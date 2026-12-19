import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { resetPassword } from "../services/authService";
import Input from "../components/Input";
import Button from "../components/Button";
import getError from "../utils/getError";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setError("Password must be at least 6 characters with a letter and a number");
      return;
    }
    setError("");

    setLoading(true);
    try {
      await resetPassword(token, { password });
      toast.success("Password changed. Please login");
      navigate("/login");
    } catch (err) {
      toast.error(getError(err));
    }
    setLoading(false);
  };

  return (
    <div className="flex justify-center">
      <div className="bg-white w-full max-w-sm rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-slate-800 mb-4">Set new password</h1>
        <form onSubmit={handleSubmit}>
          <Input label="New password" name="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} error={error} />
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Please wait..." : "Save password"}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
