import db from "./db.js";

// 1. Add a user as a volunteer for a project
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

// 3. Check if a user is volunteering for a specific project
async function isUserVolunteering(userId, projectId) {
    const query = `
    SELECT *
    FROM project_volunteers
    WHERE users_id = $1 AND project_id = $2;
    `;
    const result = await db.query(query, [userId, projectId]);
    return result.rows.length > 0;
}

// 4. Get all volunteers for a specific user(userId)
async function getAllVolunteersProjectsByUserId(userId) {
    const query = `
    SELECT 
    p.project_id,
    p.name,
    p.description,
    p.date,
    p.image_filename,
    p.link,
    pv.volunteered_at
    FROM project_volunteers pv
    JOIN projects p ON pv.project_id = p.project_id
    WHERE pv.users_id = $1
    ORDER BY pv.volunteered_at DESC, p.name ASC;
`;
const result = await db.query(query, [userId]);
return result.rows;
}


export { addVolunteer, removeVolunteer, isUserVolunteering, getAllVolunteersProjectsByUserId };
