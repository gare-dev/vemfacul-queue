import IORedis from "ioredis";
import { ReportedPostsRepository } from "../repositories/ReportedPostsRepository";
import { Worker } from "bullmq";
import { normalizeText } from "../lib/profanity/normalizer";
import badWordsList from "../../utils/badWordsList"
import { NotificationsRepository } from "../repositories/NotificationsRepository";


const connection = new IORedis(process.env.IOREDIS_URL ?? "", { maxRetriesPerRequest: null });

const reportedPosts_repo = new ReportedPostsRepository()
const noti_repo = new NotificationsRepository()

const reportedPostsWorker = new Worker(
    "reportedPostsQueue",
    async job => {
        try {
            const { id_user, reported_by, post } = job.data;
            console.log("Processando post denunciado:", job.data)

            const normalized_content = normalizeText(post).final
            console.log(normalized_content)

            if (badWordsList.some(badWord => normalized_content.includes(badWord as string))) {
                console.log("❌ Conteúdo impróprio detectado. Removendo post denunciado.")
                return await Promise.all([
                    reportedPosts_repo.updateReportedPostStatus(job.data.id_post, "REMOVED"),
                    noti_repo.insertNotification(id_user, `Uma post denunciado por você foi removido por conter conteúdo impróprio.`, "Denuncias"),
                ]);
            }
            console.log("✅ Conteúdo apropriado. Ignorando denúncia.")
            return await Promise.all([
                reportedPosts_repo.updateReportedPostStatus(job.data.id_post, "IGNORED"),
                noti_repo.insertNotification(id_user, `Uma post denunciado por você foi revisado e não violou nossas diretrizes.`, "Denuncias")
            ])
        } catch (error) {
            console.log(error)
        }
    },
    { connection }

)

reportedPostsWorker.on("completed", job => {
    console.log(`✅ Job ${job.id} concluído: ${job}`);
});

reportedPostsWorker.on("ready", () => {
    console.log(`✅ Reported Posts Worker rodando!`)
});

reportedPostsWorker.on("failed", (job, err) => {
    console.error(`❌ Job ${job?.id} falhou:`, err);
});

export default reportedPostsWorker;