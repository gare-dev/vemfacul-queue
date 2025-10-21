import pool from "../config/connect"


export class ReportedPostsRepository {
    async updateReportedPostStatus(id_post: string, status: "IGNORED" | "REMOVED") {
        const values = [status, id_post];

        const query = "UPDATE reported_posts_table SET status = $1 WHERE id_reported_post = $2";
        return pool.query(query, values);
    }
}