import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { forgotPassword } from "../services/authService";
import Input from "../components/Input";
import Button from "../components/Button";
import getError from "../utils/getError";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [resetLink, setResetLink] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("Enter a valid email");
      return;
    }
    setError("");

    setLoading(true);
    try {
      const data = await forgotPassword({ email });
      setDone(true);
      // there is no email service in this project, so while developing the link is shown here
      if (data.resetLink) setResetLink(data.resetLink);
      toast.success("Reset link created");
    } catch (err) {
      toast.error(getError(err));
    }
    setLoading(false);
  };

  return (
    <div className="flex justify-center">
      <div className="bg-white w-full max-w-sm rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-slate-800 mb-4">Forgot password</h1>
        <form onSubmit={handleSubmit}>
          <Input label="Your email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Please wait..." : "Get reset link"}
          </Button>
        </form>

        {done && (
          <div className="bg-indigo-50 text-indigo-900 text-sm rounded p-3 mt-4">
            The reset link is valid for 15 minutes. Email sending is not part of this project, so the link is printed in the server console.
            {resetLink && (
              <p className="mt-2">
                <a href={resetLink} className="underline">Click here to reset your password</a>
              </p>
            )}
          </div>
        )}
        <p className="text-sm mt-4 text-center">
          <Link to="/login" className="text-indigo-600">Back to login</Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
