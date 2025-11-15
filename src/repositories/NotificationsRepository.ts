import pool from "../config/connect"
import { notificationQueue } from "../queues/notificationsQueue"

export class NotificationsRepository {
    async insertNotification(id_user: string, content: string, type: "Denuncias" | "Redação") {
        const values = [id_user, content, type]

        const query = "INSERT INTO notifications_table (id_user, content, type) VALUES($1, $2, $3)"
        return pool.query(query, values)
    }

    async createNotification(id_user: string, content: string, type: "Redação") {
        await notificationQueue.add("notification", { id_user, content, type })
    }
}