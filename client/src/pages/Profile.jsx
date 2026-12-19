import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { updateProfile, changePassword } from "../services/authService";
import Input from "../components/Input";
import Button from "../components/Button";
import getError from "../utils/getError";
import { getFieldErrors } from "../utils/helpers";

const Profile = () => {
  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState({ name: user.name, phone: user.phone || "" });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [passwords, setPasswords] = useState({ oldPassword: "", newPassword: "" });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    const errors = {};
    if (!profile.name.trim()) errors.name = "Name is required";
    if (profile.phone && !/^[6-9]\d{9}$/.test(profile.phone)) errors.phone = "Enter a valid 10 digit mobile number";
    setProfileErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSavingProfile(true);
    try {
      const data = await updateProfile(profile);
      updateUser(data.user);
      toast.success("Profile updated");
    } catch (error) {
      setProfileErrors(getFieldErrors(error));
      toast.error(getError(error));
    }
    setSavingProfile(false);
  };

  const savePassword = async (e) => {
    e.preventDefault();
    const errors = {};
    if (!passwords.oldPassword) errors.oldPassword = "Old password is required";
    if (passwords.newPassword.length < 6) errors.newPassword = "New password must be at least 6 characters";
    else if (!/[A-Za-z]/.test(passwords.newPassword) || !/\d/.test(passwords.newPassword)) errors.newPassword = "New password must have a letter and a number";
    setPasswordErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSavingPassword(true);
    try {
      await changePassword(passwords);
      toast.success("Password changed");
      setPasswords({ oldPassword: "", newPassword: "" });
    } catch (error) {
      setPasswordErrors(getFieldErrors(error));
      toast.error(getError(error));
    }
    setSavingPassword(false);
  };

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <form onSubmit={saveProfile} className="bg-white rounded-lg shadow p-4">
        <h1 className="text-lg font-bold text-slate-800 mb-3">My Profile</h1>
        <Input label="Email" name="email" value={user.email} disabled readOnly />
        <Input label="Name" name="name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} error={profileErrors.name} />
        <Input label="Phone" name="phone" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} error={profileErrors.phone} />
        <Button type="submit" disabled={savingProfile}>{savingProfile ? "Saving..." : "Save profile"}</Button>
      </form>

      <form onSubmit={savePassword} className="bg-white rounded-lg shadow p-4">
        <h2 className="text-lg font-bold text-slate-800 mb-3">Change Password</h2>
        <Input label="Old password" name="oldPassword" type="password" value={passwords.oldPassword} onChange={(e) => setPasswords({ ...passwords, oldPassword: e.target.value })} error={passwordErrors.oldPassword} />
        <Input label="New password" name="newPassword" type="password" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} error={passwordErrors.newPassword} />
        <Button type="submit" disabled={savingPassword}>{savingPassword ? "Saving..." : "Change password"}</Button>
      </form>
    </div>
  );
};

export default Profile;
