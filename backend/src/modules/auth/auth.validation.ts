export const validateRegister = (
  fullName: string,
  email: string,
  password: string
) => {
  if (!fullName || !email || !password) {
    throw new Error("All fields are required");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Invalid email address");
  }

  if (password.length < 8) {
    throw new Error("Password must contain at least 8 characters");
  }
};