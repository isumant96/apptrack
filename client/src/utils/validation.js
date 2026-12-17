// Same rules as the backend validators, so users see errors before a request is sent.
export const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
export const URL_PATTERN = /^https?:\/\/\S+$/i;
export const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).+$/;
