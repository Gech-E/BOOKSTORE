"use client";

import { useState } from "react";
import { useAuthStore } from "@/store/auth-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, Mail, Lock, Shield, Save, CheckCircle2, Loader2 } from "lucide-react";
import api from "@/lib/axios";
import { useMutation } from "@tanstack/react-query";

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [saved, setSaved] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });
  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  const profileMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.put("/users/me", data);
      return res.data;
    },
    onSuccess: (data) => {
      useAuthStore.setState({ user: data });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
  });

  const handleProfileSave = () => {
    profileMutation.mutate(profileData);
  };

  const handlePasswordSave = () => {
    if (passwords.new !== passwords.confirm) return;
    profileMutation.mutate({ password: passwords.new });
    setPasswords({ current: "", new: "", confirm: "" });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Settings</h2>
        <p className="text-slate-500 mt-1">Manage your account preferences</p>
      </div>

      {/* Success Banner */}
      {saved && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 text-sm font-medium animate-in slide-in-from-top-2">
          <CheckCircle2 className="h-4 w-4" /> Changes saved successfully
        </div>
      )}

      {/* Profile Section */}
      <Card className="border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center">
              <User className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg text-slate-900">Profile Information</CardTitle>
              <p className="text-sm text-slate-500">Update your personal details</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-5">
          {/* Avatar */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center text-white font-bold text-xl shadow-lg">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div>
              <p className="font-semibold text-slate-900">{user?.name}</p>
              <p className="text-sm text-slate-500">{user?.role === "admin" ? "Administrator" : "Member"}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            <div className="space-y-2">
              <Label htmlFor="settings-name" className="text-slate-700 flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" /> Full Name
              </Label>
              <Input
                id="settings-name"
                value={profileData.name}
                onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                className="bg-slate-50 border-slate-200 text-slate-900"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="settings-email" className="text-slate-700 flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" /> Email Address
              </Label>
              <Input
                id="settings-email"
                type="email"
                value={profileData.email}
                onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                className="bg-slate-50 border-slate-200 text-slate-900"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button onClick={handleProfileSave} disabled={profileMutation.isPending} className="bg-slate-900 hover:bg-slate-800 text-white">
              {profileMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />} Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Password Section */}
      <Card className="border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
              <Lock className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg text-slate-900">Change Password</CardTitle>
              <p className="text-sm text-slate-500">Ensure your account stays secure</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="current-password" className="text-slate-700">Current Password</Label>
            <Input
              id="current-password"
              type="password"
              value={passwords.current}
              onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
              className="bg-slate-50 border-slate-200 text-slate-900 max-w-md"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <Label htmlFor="new-password" className="text-slate-700">New Password</Label>
              <Input
                id="new-password"
                type="password"
                value={passwords.new}
                onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                className="bg-slate-50 border-slate-200 text-slate-900"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password" className="text-slate-700">Confirm New Password</Label>
              <Input
                id="confirm-password"
                type="password"
                value={passwords.confirm}
                onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                className="bg-slate-50 border-slate-200 text-slate-900"
              />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <Button onClick={handlePasswordSave} disabled={profileMutation.isPending || !passwords.new || passwords.new !== passwords.confirm} variant="outline" className="border-slate-200 text-slate-700 hover:bg-slate-50">
              {profileMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Lock className="mr-2 h-4 w-4" />} Update Password
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Account Info */}
      <Card className="border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg text-slate-900">Account Details</CardTitle>
              <p className="text-sm text-slate-500">Your account information</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Role</p>
              <p className="font-semibold text-slate-900 capitalize">{user?.role || "User"}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Member Since</p>
              <p className="font-semibold text-slate-900">May 2026</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Account ID</p>
              <p className="font-semibold text-slate-900 font-mono text-sm">#{user?.id || "—"}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
