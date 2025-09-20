import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Toggle user active/inactive status
export async function POST(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: userId } = params;

    if (!userId) {
      return Response.json({ error: "User ID is required" }, { status: 400 });
    }

    // Verify user owns the application that contains this user
    const [user] = await sql`
      SELECT au.id, au.application_id, au.username, au.is_active 
      FROM app_users au
      JOIN applications a ON au.application_id = a.id
      WHERE au.id = ${userId} AND a.owner_id = ${session.user.id}
    `;

    if (!user) {
      return Response.json({ error: "User not found or access denied" }, { status: 404 });
    }

    // Toggle the active status
    const newStatus = !user.is_active;
    
    await sql`
      UPDATE app_users 
      SET is_active = ${newStatus}
      WHERE id = ${userId}
    `;

    return Response.json({ 
      message: `User ${newStatus ? 'enabled' : 'disabled'} successfully`,
      is_active: newStatus
    });
  } catch (error) {
    console.error("Error toggling user status:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}