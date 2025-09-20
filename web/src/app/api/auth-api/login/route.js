import sql from "@/app/api/utils/sql";

// User login (like real KeyAuth)
export async function POST(request) {
  try {
    const body = await request.json();
    const { 
      application_id, 
      username, 
      password, 
      hwid 
    } = body;

    // Validate required fields
    if (!application_id || !username || !password || !hwid) {
      return Response.json({ 
        success: false, 
        error: "Missing required fields: application_id, username, password, hwid" 
      }, { status: 400 });
    }

    // Check if application exists
    const [application] = await sql`
      SELECT id, name FROM applications WHERE id = ${application_id}
    `;

    if (!application) {
      return Response.json({ 
        success: false, 
        error: "Invalid application ID" 
      }, { status: 400 });
    }

    // Find user by username and application
    const [user] = await sql`
      SELECT 
        au.id,
        au.username,
        au.hwid,
        au.expires_at,
        au.is_active,
        au.created_at,
        aa.password
      FROM app_users au
      LEFT JOIN auth_accounts aa ON au.id = aa."userId" AND aa.provider = 'app-auth'
      WHERE au.username = ${username} 
        AND au.application_id = ${application_id}
    `;

    if (!user) {
      return Response.json({ 
        success: false, 
        error: "Invalid username or password" 
      }, { status: 401 });
    }

    // Check password
    if (user.password !== password) {
      return Response.json({ 
        success: false, 
        error: "Invalid username or password" 
      }, { status: 401 });
    }

    // Check if account is active
    if (!user.is_active) {
      return Response.json({ 
        success: false, 
        error: "Account is disabled" 
      }, { status: 401 });
    }

    // Check if account has expired
    if (user.expires_at && new Date(user.expires_at) < new Date()) {
      return Response.json({ 
        success: false, 
        error: "Account has expired" 
      }, { status: 401 });
    }

    // Check HWID match
    if (user.hwid !== hwid) {
      return Response.json({ 
        success: false, 
        error: "HWID mismatch - please contact support" 
      }, { status: 401 });
    }

    // Update last login
    await sql`
      UPDATE app_users 
      SET 
        last_login = NOW(),
        ip_address = ${request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'}
      WHERE id = ${user.id}
    `;

    return Response.json({ 
      success: true, 
      message: "Login successful",
      user: {
        id: user.id,
        username: user.username,
        expires_at: user.expires_at,
        created_at: user.created_at,
        last_login: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error("Error in user login:", error);
    return Response.json({ 
      success: false, 
      error: "Internal server error" 
    }, { status: 500 });
  }
}