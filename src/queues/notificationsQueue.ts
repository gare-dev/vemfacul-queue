import IORedis from "ioredis"
import { Queue } from "bullmq"

const connection = new IORedis(process.env.IOREDIS_URL ?? "", { maxRetriesPerRequest: null })
// CRIADO A FILA DE NOTIFICAÇÕES

export const notificationQueue = new Queue("notificationsQueue", { connection }) 
