const isText = (value) => typeof value === "string" && value.trim() !== "";
const isValidEmail = (email) => typeof email === "string" && /^\S+@\S+\.\S+$/.test(email);
const isValidPhone = (phone) => typeof phone === "string" && /^[6-9]\d{9}$/.test(phone);
const isValidPincode = (pincode) => typeof pincode === "string" && /^\d{6}$/.test(pincode);
const isValidUrl = (text) => {
  if (text.startsWith("/")) 
    return true; 
  try {
    new URL(text);
    return true;
  } catch (error) {
    return false;
  }
};
const getPasswordError = (password) => {
  if (typeof password !== "string" || password.length < 6) return "Password must be at least 6 characters";
  if (!/[A-Za-z]/.test(password)) return "Password must have a letter";
  if (!/\d/.test(password)) return "Password must have a number";
  return "";
};
const isValidDateText = (text) => typeof text === "string" && /^\d{4}-\d{2}-\d{2}$/.test(text) && !isNaN(new Date(text));

module.exports = { isText, isValidEmail, isValidPhone, isValidPincode, isValidUrl, getPasswordError, isValidDateText };
