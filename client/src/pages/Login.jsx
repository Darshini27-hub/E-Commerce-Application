import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation, Navigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import Input from "../components/Input";
import Button from "../components/Button";
import getError from "../utils/getError";

const Login = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    const message = localStorage.getItem("logoutMessage");
    if (message) {
      toast.error(message);
      localStorage.removeItem("logoutMessage");
    }
  }, []);

  if (user) return <Navigate to={user.role === "admin" ? "/admin/dashboard" : "/"} />;

  const validate = () => {
    const newErrors = {};
    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!email.includes("@")) {
      newErrors.email = "Enter a valid email";
    }
    if (!password) {
      newErrors.password = "Password is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const loggedUser = await login(email, password);
      toast.success("Login successful");
      // go back to the page the user wanted before login
      const goTo = (location.state && location.state.from) || (loggedUser.role === "admin" ? "/admin/dashboard" : "/");
      navigate(goTo, { replace: true });
    } catch (error) {
      toast.error(getError(error));
    }
    setLoading(false);
  };

  return (
    <div className="flex justify-center">
      <div className="bg-white w-full max-w-sm rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-slate-800 text-center mb-1">Welcome back</h1>
        <p className="text-center text-slate-500 text-sm mb-6">Login to your account</p>

        <form onSubmit={handleSubmit}>
          <Input label="Email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} placeholder="Enter email" />
          <Input label="Password" name="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} placeholder="Enter password" />
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Logging in..." : "Login"}
          </Button>
        </form>

        <p className="text-sm mt-4 text-center">
          <Link to="/forgot-password" className="text-indigo-600">Forgot password?</Link>
        </p>
        <p className="text-sm mt-2 text-center text-slate-600">
          New here? <Link to="/register" className="text-indigo-600">Create an account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
