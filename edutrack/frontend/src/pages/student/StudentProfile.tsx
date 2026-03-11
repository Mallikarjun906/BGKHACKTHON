import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { studentAPI } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { User, Edit3, Save, X } from "lucide-react";

export default function StudentProfile() {
  const { updateUser } = useAuth();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<any>({});
  const f = (k: string) => (e: any) => setForm((p: any) => ({ ...p, [k]: e.target.value }));

  const { data: profileRes, isLoading } = useQuery({ queryKey: ["student-profile"], queryFn: studentAPI.getProfile });
  const profile: any = (profileRes as any)?.data;

  useEffect(() => { if (profile) setForm({ name: profile.name, college: profile.college || "", department: profile.department || "", year: profile.year || "", cgpa: profile.cgpa || "", bio: profile.bio || "", skills: profile.skills?.join(", ") || "", phone: profile.phone || "", linkedIn: profile.linkedIn || "", github: profile.github || "" }); }, [profile]);

  const update = useMutation({
    mutationFn: (d: any) => studentAPI.updateProfile({ ...d, skills: d.skills?.split(",").map((s: string) => s.trim()).filter(Boolean), year: d.year ? Number(d.year) : undefined, cgpa: d.cgpa ? Number(d.cgpa) : undefined }),
    onSuccess: (res: any) => { toast.success("Profile updated!"); updateUser({ name: res.data?.name }); qc.invalidateQueries({ queryKey: ["student-profile"] }); setEditing(false); },
    onError: (e: any) => toast.error(e.message),
  });

  if (isLoading) return <DashboardLayout><LoadingSpinner /></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="section-title mb-1">Profile</h1><p className="text-slate-400">Manage your personal information</p></div>
        <button onClick={() => setEditing(!editing)} className={editing ? "btn-ghost" : "btn-secondary flex items-center gap-2 text-sm"}>
          {editing ? <><X className="w-4 h-4" /> Cancel</> : <><Edit3 className="w-4 h-4" /> Edit</>}
        </button>
      </div>

      <div className="max-w-2xl">
        <div className="card p-8">
          {/* Avatar */}
          <div className="flex items-center gap-5 mb-8 pb-8 border-b border-slate-800/60">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold">
              {profile?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-white">{profile?.name}</h2>
              <p className="text-slate-400">{profile?.email}</p>
              {profile?.studentId && <p className="text-brand-400 font-mono text-sm mt-1">{profile.studentId}</p>}
            </div>
          </div>

          {editing ? (
            <form onSubmit={e => { e.preventDefault(); update.mutate(form); }} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2"><label className="label">Full Name</label><input className="input" value={form.name || ""} onChange={f("name")} required /></div>
                <div><label className="label">College</label><input className="input" placeholder="IIT Mumbai" value={form.college || ""} onChange={f("college")} /></div>
                <div><label className="label">Department</label><input className="input" placeholder="Computer Science" value={form.department || ""} onChange={f("department")} /></div>
                <div><label className="label">Year</label><select className="input" value={form.year || ""} onChange={f("year")}><option value="">Select</option>{[1,2,3,4,5].map(y => <option key={y} value={y}>Year {y}</option>)}</select></div>
                <div><label className="label">CGPA</label><input className="input" type="number" step="0.1" min="0" max="10" placeholder="8.5" value={form.cgpa || ""} onChange={f("cgpa")} /></div>
                <div className="col-span-2"><label className="label">Bio</label><textarea className="input resize-none h-20" placeholder="A brief intro about yourself..." value={form.bio || ""} onChange={f("bio")} /></div>
                <div className="col-span-2"><label className="label">Skills (comma-separated)</label><input className="input" placeholder="JavaScript, React, Python" value={form.skills || ""} onChange={f("skills")} /></div>
                <div><label className="label">Phone</label><input className="input" placeholder="+91 9876543210" value={form.phone || ""} onChange={f("phone")} /></div>
                <div><label className="label">LinkedIn URL</label><input className="input" placeholder="linkedin.com/in/..." value={form.linkedIn || ""} onChange={f("linkedIn")} /></div>
                <div className="col-span-2"><label className="label">GitHub URL</label><input className="input" placeholder="github.com/..." value={form.github || ""} onChange={f("github")} /></div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setEditing(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={update.isPending} className="btn-primary flex-1 flex items-center justify-center gap-2"><Save className="w-4 h-4" />{update.isPending ? "Saving..." : "Save Changes"}</button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <InfoRow label="College" value={profile?.college} />
              <InfoRow label="Department" value={profile?.department} />
              <InfoRow label="Year" value={profile?.year ? `Year ${profile.year}` : undefined} />
              <InfoRow label="CGPA" value={profile?.cgpa} />
              {profile?.bio && <div><p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Bio</p><p className="text-slate-300 text-sm">{profile.bio}</p></div>}
              {profile?.skills?.length > 0 && (
                <div><p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Skills</p>
                  <div className="flex flex-wrap gap-2">{profile.skills.map((s: string) => <span key={s} className="px-3 py-1 rounded-lg bg-brand-500/10 border border-brand-500/20 text-brand-400 text-sm">{s}</span>)}</div>
                </div>
              )}
              {profile?.facultyMentor && (
                <div className="pt-4 border-t border-slate-800/60">
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Faculty Mentor</p>
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/50">
                    <div className="w-9 h-9 rounded-xl bg-brand-500/15 flex items-center justify-center text-brand-400 font-bold">{profile.facultyMentor.name[0]}</div>
                    <div><p className="text-sm font-medium text-white">{profile.facultyMentor.name}</p><p className="text-xs text-slate-500">{profile.facultyMentor.email}</p></div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

const InfoRow = ({ label, value }: { label: string; value: any }) => !value ? null : (
  <div className="flex justify-between items-center py-2 border-b border-slate-800/40 last:border-0">
    <span className="text-slate-500 text-sm">{label}</span>
    <span className="text-slate-200 text-sm font-medium">{value}</span>
  </div>
);
