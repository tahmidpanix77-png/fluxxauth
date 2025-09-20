import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Reset HWID for a user (allow them to register from a new device)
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
      SELECT au.id, au.application_id, au.username 
      FROM app_users au
      JOIN applications a ON au.application_id = a.id
      WHERE au.id = ${userId} AND a.owner_id = ${session.user.id}
    `;

    if (!user) {
      return Response.json({ error: "User not found or access denied" }, { status: 404 });
    }

    // Generate a temporary HWID reset token
    const resetToken = 'RESET_' + Math.random().toString(36).substring(2, 15);

    // Update the user's HWID to the reset token (they'll need to login again to set new HWID)
    await sql`
      UPDATE app_users 
      SET hwid = ${resetToken}
      WHERE id = ${userId}
    `;

    return Response.json({ 
      message: "HWID reset successfully. User can now login from a new device.",
      reset_token: resetToken
    });
  } catch (error) {
    console.error("Error resetting HWID:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}