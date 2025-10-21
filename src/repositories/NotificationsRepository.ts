import pool from "../config/connect"

export class NotificationsRepository {
    async insertNotification(id_user: string, content: string) {
        const values = [id_user, content, "Denuncias"]

        const query = "INSERT INTO notifications_table (id_user, content, type) VALUES($1, $2, $3)"
        return pool.query(query, values)
    }
}