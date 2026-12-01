import db from "../db.js";

// 1. Add a user as a volunter for a project
async function addVolunteer(userId, projectId) {
    const query = `
    INSERT INTO project_volunteers (users_id, project_id)
    VALUES ($1, $2)
    ON CONFLICT (users_id, project_id) DO NOTHING
    RETURNING *;
`;
const result = await db.query(query, [userId, projectId]);
return result.rows[0] || null;
}

// 2. Remove a user as a volunteer from a project
async function removeVolunteer(userId, projectId) {
    const query = `
    DELETE FROM project_volunteers
    WHERE users_id = $1 and project_id = $2
    RETURNING *;
`;
const result = await db.query(query, [userId, projectId]);
return result.rows[0] || null;
}

// 3. 