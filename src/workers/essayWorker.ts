import { Worker } from "bullmq";
import IORedis from "ioredis";
import client from "../config/huggingface"; // seu client da IA
import { EssaysRepository } from "../repositories/EssayRepository"; // função que insere no banco
import formatRedacaoFeedback from "../../utils/formatEssay";
import { NotificationsRepository } from "../repositories/NotificationsRepository";

const connection = new IORedis(process.env.IOREDIS_URL ?? "", { maxRetriesPerRequest: null });

const essay_repo = new EssaysRepository()
const noti_repo = new NotificationsRepository()

const essayWorker = new Worker(
    "essayQueue",
    async job => {
        try {
            const { id_user, essay, title, theme } = job.data;

            if (!essay) throw new Error("Redação não encontrada");

            const response = await client.chatCompletion({
                provider: "auto",
                model: "Qwen/Qwen2.5-7B-Instruct-1M",
                messages: [
                    {
                        role: "user",
                        content: `Você é um avaliador de redações do ENEM. Avalie a redação abaixo com base nas 5 competências do ENEM:
Tema: ${theme}
Redação: ${essay}
IMPORTANTE: Sempre termine sua resposta com:
NOTA = [valor numérico de 0 a 1000]`
                    }
                ]
            });
            console.log(response)
            const text = response.choices[0].message.content;
            const match = text?.match(/NOTA\s*=\s*(\d+)/);
            const nota = match ? parseInt(match[1], 10) : null;
            const formated_answer = formatRedacaoFeedback(text ?? "");

            await essay_repo.insertEssay(id_user, essay, title, theme, nota, formated_answer);
            await noti_repo.insertNotification(id_user, `A correção da redação com o título '${title}' já está disponível na aba de redações!`)

            return { notes: formated_answer, score: nota };
        } catch (error: any) {
            console.error(`Erro ao processar redação: ${error.message}`, error);
            throw error;
        }
    },
    { connection }
);

essayWorker.on("completed", job => {
    console.log(`✅ Job ${job.id} concluído`);
});

essayWorker.on("ready", () => {
    console.log(`✅ Essay Worker rodando!`)
})

essayWorker.on("failed", (job, err) => {
    console.error(`❌ Job ${job?.id} falhou:`, err);
});

export default essayWorker;