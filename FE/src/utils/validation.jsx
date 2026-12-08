
export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validatePassword(password) {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password)
  );
}

export function validateSignup(form) {
  const errors = {};

  if (!form.name?.trim()) {
    errors.name = "Name is required";
  }

  if (!validateEmail(form.email)) {
    errors.email = "Enter a valid email address";
  }

  if (!validatePassword(form.password)) {
    errors.password =
      "Use at least 8 characters with uppercase, lowercase and a number";
  }

  if (form.password !== form.confirmPassword) {
    errors.confirmPassword = "Passwords do not match";
  }

  return errors;
}
