# Server Documentation

## Admin Management

To promote a user to admin, use the `set_admin.js` script located in the `scripts` directory.

### Prerequisites

- Ensure you are in the `server` directory.
- Ensure dependencies are installed (`npm install`).
- Ensure your `.env` file is correctly configured with `MONGO_URI`.

### Usage

Run the script using Node.js, providing the email of the user you want to promote:

```bash
node scripts/set_admin.js <user_email>
```

### Example

```bash
node scripts/set_admin.js user@example.com
```

This will update the user's role to `admin` in the database. The user may need to log out and log back in for the changes to take effect.
