import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AWARD_CATEGORIES } from '../data/seedData';
import {
  SUPABASE_KEY,
  SUPABASE_URL,
  getDocumentSignedUrl,
  invokeManageUsers,
  supabase,
  uploadAvatarFile,
  uploadDocumentFile,
} from '../lib/supabase';

const AppContext = createContext(null);

const formatRelTime = (iso) => {
  if (!iso) return 'Just now';
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'Yesterday';
  return `${days}d ago`;
};

const mapProfileToStudent = (row, batchById) => ({
  id: row.id,
  name: row.name,
  email: row.email,
  branch: row.branch || 'English Speaking',
  batch: batchById.get(row.batch_id) || 'Unassigned',
  batchId: row.batch_id,
  phone: row.phone || '',
  dob: row.dob || '',
  guardian: row.guardian || '',
  address: row.address || '',
  joinedDate: row.joined_date || '',
  batchDuration: row.batch_duration || '6 Months',
  extendedMonths: Number(row.extended_months) || 0,
  extensionNote: row.extension_note || '',
  extensionHistory: Array.isArray(row.extension_history) ? row.extension_history : [],
  photoUrl: row.photo_url || null,
  avatarColor: row.avatar_color || 'from-[#0b2c4d] to-[#0092a1]',
});

const mapProfileToStaff = (row) => ({
  id: row.id,
  name: row.name,
  email: row.email,
  role: row.designation || (row.role === 'owner' ? 'Owner & Director' : 'English Trainer'),
  accessLevel: row.role,
  phone: row.phone || '',
  photoUrl: row.photo_url || null,
  avatarColor: row.avatar_color || 'from-[#007381] to-[#26c6da]',
});

export function AppProvider({ children }) {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [hasOwner, setHasOwner] = useState(null); // null = checking

  const [currentProfile, setCurrentProfile] = useState(null);
  const [batchRows, setBatchRows] = useState([]);
  const [students, setStudents] = useState([]);
  const [staff, setStaff] = useState([]);
  const [attendanceSessions, setAttendanceSessions] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [awards, setAwards] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [toast, setToast] = useState(null);
  const loadedUserIdRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  }, []);

  const batches = useMemo(() => batchRows.map((b) => b.name), [batchRows]);

  const batchIdByName = useMemo(() => {
    const m = new Map();
    batchRows.forEach((b) => m.set(b.name, b.id));
    return m;
  }, [batchRows]);

  const batchNameById = useMemo(() => {
    const m = new Map();
    batchRows.forEach((b) => m.set(b.id, b.name));
    return m;
  }, [batchRows]);

  // Check if initial Owner account has been created
  const checkHasOwner = useCallback(async () => {
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/bootstrap-owner`, {
        method: 'GET',
        headers: { apikey: SUPABASE_KEY },
      });
      if (!res.ok) {
        setHasOwner(true);
        return true;
      }
      const data = await res.json();
      setHasOwner(Boolean(data?.hasOwner));
      return Boolean(data?.hasOwner);
    } catch {
      setHasOwner(true);
      return true;
    }
  }, []);

  // Load all data scoped automatically by Supabase RLS
  const loadWorkspaceData = useCallback(async (userId) => {
    if (!userId) return;
    setDataLoading(true);
    try {
      // 1. Fetch caller profile & batches first
      const [{ data: myProfile, error: profErr }, { data: bRows, error: bErr }] =
        await Promise.all([
          supabase.from('profiles').select('*').eq('id', userId).single(),
          supabase.from('batches').select('*').order('created_at', { ascending: true }),
        ]);

      if (profErr || !myProfile) {
        throw new Error(profErr?.message || 'Profile not found for this account.');
      }
      if (bErr) throw bErr;

      const bById = new Map((bRows || []).map((b) => [b.id, b.name]));
      loadedUserIdRef.current = userId;
      setCurrentProfile(myProfile);
      setBatchRows(bRows || []);

      const isAdminOrStaff = myProfile.role === 'owner' || myProfile.role === 'staff';

      // 2. Fetch remaining tables (RLS filters rows for students automatically)
      const [
        profilesRes,
        sessionsRes,
        recordsRes,
        schedulesRes,
        docsRes,
        awardsRes,
        notifsRes,
      ] = await Promise.all([
        isAdminOrStaff
          ? supabase.from('profiles').select('*').order('created_at', { ascending: true })
          : Promise.resolve({ data: [myProfile], error: null }),
        supabase
          .from('attendance_sessions')
          .select('*')
          .order('session_date', { ascending: false }),
        supabase.from('attendance_records').select('*'),
        supabase.from('schedules').select('*').order('created_at', { ascending: true }),
        supabase.from('documents').select('*').order('created_at', { ascending: false }),
        supabase.from('awards').select('*').order('created_at', { ascending: false }),
        supabase
          .from('notifications')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(20),
      ]);

      if (profilesRes.error) throw profilesRes.error;
      if (sessionsRes.error) throw sessionsRes.error;
      if (recordsRes.error) throw recordsRes.error;
      if (schedulesRes.error) throw schedulesRes.error;
      if (docsRes.error) throw docsRes.error;
      if (awardsRes.error) throw awardsRes.error;
      if (notifsRes.error) throw notifsRes.error;

      const allProfiles = profilesRes.data || [];
      setStudents(
        allProfiles
          .filter((p) => p.role === 'student')
          .map((p) => mapProfileToStudent(p, bById))
      );
      setStaff(
        allProfiles
          .filter((p) => p.role === 'owner' || p.role === 'staff')
          .map(mapProfileToStaff)
      );

      // Index attendance records by session_id
      const recsBySession = new Map();
      (recordsRes.data || []).forEach((r) => {
        if (!recsBySession.has(r.session_id)) recsBySession.set(r.session_id, {});
        recsBySession.get(r.session_id)[r.student_id] = r.status;
      });

      setAttendanceSessions(
        (sessionsRes.data || []).map((s) => ({
          id: s.id,
          date: s.session_date,
          batch: bById.get(s.batch_id) || 'Unknown Batch',
          batchId: s.batch_id,
          dayType: s.day_type,
          markedBy: s.marked_by,
          records: recsBySession.get(s.id) || {},
        }))
      );

      setSchedules(
        (schedulesRes.data || []).map((s) => ({
          id: s.id,
          day: s.day,
          batch: s.batch_id ? bById.get(s.batch_id) || 'All Batches' : 'All Batches',
          batchId: s.batch_id,
          teacher: s.teacher,
          topic: s.topic,
        }))
      );

      setDocuments(
        (docsRes.data || []).map((d) => ({
          id: d.id,
          title: d.title,
          description: d.description || '',
          batch: d.batch_id ? bById.get(d.batch_id) || 'All Batches' : 'All Batches',
          batchId: d.batch_id,
          fileType: d.file_type || 'NOTE',
          fileName: d.file_name || '',
          fileSize: d.file_size || '',
          storagePath: d.storage_path || null,
          externalUrl: d.external_url || '',
          contentText: d.content_text || '',
          uploadedBy: d.uploaded_by,
          uploadedAt: d.uploaded_at,
        }))
      );

      const catTitle = (key) =>
        AWARD_CATEGORIES.find((c) => c.key === key)?.title || 'Award';

      setAwards(
        (awardsRes.data || []).map((a) => ({
          id: a.id,
          category: a.category,
          categoryTitle: catTitle(a.category),
          studentId: a.student_id,
          studentName: a.student_name,
          batch: a.batch_name,
          photoUrl: a.photo_url || null,
          avatarColor: a.avatar_color || 'from-[#0b2c4d] to-[#0092a1]',
          period: a.period || '',
          citation: a.citation || '',
          updatedBy: a.updated_by || '',
        }))
      );

      setNotifications(
        (notifsRes.data || []).map((n) => ({
          id: n.id,
          title: n.title,
          message: n.message,
          time: formatRelTime(n.created_at),
          targetBatch: n.batch_id ? bById.get(n.batch_id) || 'All Batches' : 'All Batches',
          type: n.type || 'info',
        }))
      );
    } catch (err) {
      // If initial profile lookup failed (e.g. account deleted), sign out cleanly
      if (loadedUserIdRef.current !== userId) {
        loadedUserIdRef.current = null;
        await supabase.auth.signOut().catch(() => {});
        setSession(null);
        setCurrentProfile(null);
      }
      showToast(err.message || 'Failed to load data from Supabase', 'error');
    } finally {
      setDataLoading(false);
    }
  }, [showToast]);

  const clearState = useCallback(() => {
    loadedUserIdRef.current = null;
    setCurrentProfile(null);
    setBatchRows([]);
    setStudents([]);
    setStaff([]);
    setAttendanceSessions([]);
    setSchedules([]);
    setDocuments([]);
    setAwards([]);
    setNotifications([]);
  }, []);

  // Initialize auth listener (zero Login-screen flash while restoring session)
  useEffect(() => {
    let mounted = true;
    checkHasOwner();

    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      if (!mounted) return;
      setSession(initialSession);
      if (initialSession?.user) {
        loadWorkspaceData(initialSession.user.id).finally(() => {
          if (mounted) setAuthLoading(false);
        });
      } else {
        setAuthLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      if (nextSession?.user && event === 'SIGNED_IN') {
        if (loadedUserIdRef.current !== nextSession.user.id) {
          setAuthLoading(true);
          loadWorkspaceData(nextSession.user.id).finally(() => {
            if (mounted) setAuthLoading(false);
          });
        }
      } else if (event === 'SIGNED_OUT') {
        clearState();
        checkHasOwner();
        setAuthLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [checkHasOwner, clearState, loadWorkspaceData]);

  const refreshData = useCallback(async () => {
    if (session?.user?.id) {
      await loadWorkspaceData(session.user.id);
      showToast('Data synced with Supabase', 'info');
    }
  }, [session, loadWorkspaceData, showToast]);

  // Derived active user & role
  const currentUser = useMemo(() => {
    if (!session?.user || !currentProfile) return null;
    return { role: currentProfile.role, id: currentProfile.id };
  }, [session, currentProfile]);

  const isOwner = currentProfile?.role === 'owner';

  const activeStudent = useMemo(() => {
    if (currentProfile?.role !== 'student') return null;
    return mapProfileToStudent(currentProfile, batchNameById);
  }, [currentProfile, batchNameById]);

  const activeStaff = useMemo(() => {
    if (currentProfile?.role !== 'owner' && currentProfile?.role !== 'staff') return null;
    return mapProfileToStaff(currentProfile);
  }, [currentProfile]);

  // Real Email Auth
  const login = async ({ email, password }) => {
    const trimmedEmail = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    if (data?.user) {
      await loadWorkspaceData(data.user.id);
      showToast('Signed in successfully!');
    }
    return { ok: true };
  };

  const bootstrapOwner = async ({ name, email, password, phone }) => {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/bootstrap-owner`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_KEY,
      },
      body: JSON.stringify({ name, email, password, phone }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: data?.error || 'Setup failed' };
    }
    setHasOwner(true);
    return login({ email, password });
  };

  const sendPasswordReset = async (email) => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) return { ok: false, error: 'Please enter your email address.' };
    const { error } = await supabase.auth.resetPasswordForEmail(trimmed, {
      redirectTo: window.location.origin,
    });
    if (error) return { ok: false, error: error.message };
    showToast('Password reset link sent to your email!', 'info');
    return { ok: true };
  };

  const changeOwnPassword = async (newPassword) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      showToast(error.message, 'error');
      return false;
    }
    showToast('Password updated successfully!');
    return true;
  };

  // Student/Staff: Save app rating & feedback directly in Supabase
  const submitRating = async ({ rating, feedback = '' }) => {
    if (!currentProfile) return false;
    try {
      const { error } = await supabase.from('app_ratings').insert({
        user_id: currentProfile.id,
        user_name: currentProfile.name,
        user_email: currentProfile.email,
        rating: Number(rating),
        feedback: feedback.trim(),
      });
      if (error) throw error;
      showToast(`Thank you for rating us ${rating}/5! Feedback saved.`);
      return true;
    } catch (err) {
      showToast(err.message || 'Failed to save rating', 'error');
      return false;
    }
  };

  // Student/Staff: Save support inquiry directly in Supabase
  const submitSupportMessage = async ({ subject, message }) => {
    if (!currentProfile) return false;
    try {
      const batchName = batchNameById.get(currentProfile.batch_id) || '';
      const { error } = await supabase.from('support_messages').insert({
        user_id: currentProfile.id,
        user_name: currentProfile.name,
        user_email: currentProfile.email,
        batch_name: batchName,
        subject: subject.trim(),
        message: message.trim(),
      });
      if (error) throw error;
      showToast('Support message sent & saved! Our team will reach out.');
      return true;
    } catch (err) {
      showToast(err.message || 'Failed to send support message', 'error');
      return false;
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    clearState();
    showToast('Logged out successfully', 'info');
  };

  // Notification helper
  const addNotification = async ({ title, message, targetBatch = 'All Batches', type = 'info' }) => {
    const batchId =
      targetBatch && targetBatch !== 'All Batches' ? batchIdByName.get(targetBatch) || null : null;
    await supabase.from('notifications').insert({
      title,
      message,
      batch_id: batchId,
      type,
    });
  };

  // Attendance calculation for any student
  const getStudentAttendanceStats = useCallback(
    (studentId) => {
      let theoryPresent = 0;
      let theoryTotal = 0;
      let presentationPresent = 0;
      let presentationTotal = 0;
      const history = [];

      const sorted = [...attendanceSessions].sort((a, b) => (a.date < b.date ? 1 : -1));
      for (const s of sorted) {
        const status = s.records?.[studentId];
        if (!status) continue;
        if (s.dayType === 'presentation') {
          presentationTotal += 1;
          if (status === 'present') presentationPresent += 1;
        } else {
          theoryTotal += 1;
          if (status === 'present') theoryPresent += 1;
        }
        history.push({
          id: s.id,
          date: s.date,
          batch: s.batch,
          dayType: s.dayType,
          status,
          markedBy: s.markedBy,
        });
      }

      const totalPresent = theoryPresent + presentationPresent;
      const totalDays = theoryTotal + presentationTotal;
      const pct = (p, t) => (t === 0 ? 0 : Math.round((p / t) * 100));

      return {
        theory: { present: theoryPresent, total: theoryTotal, percent: pct(theoryPresent, theoryTotal) },
        presentation: {
          present: presentationPresent,
          total: presentationTotal,
          percent: pct(presentationPresent, presentationTotal),
        },
        overall: { present: totalPresent, total: totalDays, percent: pct(totalPresent, totalDays) },
        history,
      };
    },
    [attendanceSessions]
  );

  // Staff/Owner: Save attendance session
  const saveAttendanceSession = async ({ date, batch, dayType, records }) => {
    try {
      const batchId = batchIdByName.get(batch);
      if (!batchId) throw new Error('Invalid batch selected');

      const { data: sessionRow, error: sessErr } = await supabase
        .from('attendance_sessions')
        .upsert(
          {
            session_date: date,
            batch_id: batchId,
            day_type: dayType,
            marked_by: activeStaff?.name || 'Staff Member',
            created_by: session?.user?.id || null,
          },
          { onConflict: 'session_date,batch_id' }
        )
        .select('*')
        .single();

      if (sessErr) throw sessErr;

      const rows = Object.entries(records).map(([studentId, status]) => ({
        session_id: sessionRow.id,
        student_id: studentId,
        status,
      }));

      if (rows.length > 0) {
        const { error: recErr } = await supabase
          .from('attendance_records')
          .upsert(rows, { onConflict: 'session_id,student_id' });
        if (recErr) throw recErr;
      }

      const label = dayType === 'presentation' ? 'Presentation Day' : 'Theory Day';
      await addNotification({
        title: `Attendance Marked (${label})`,
        message: `${batch} attendance updated for ${date}.`,
        targetBatch: batch,
        type: 'attendance',
      });

      await loadWorkspaceData(session.user.id);
      showToast(`Saved ${batch} attendance as ${label}`);
    } catch (err) {
      showToast(err.message || 'Failed to save attendance', 'error');
    }
  };

  // Staff/Owner: Schedule CRUD
  const addSchedule = async (item) => {
    try {
      const batchId =
        item.batch && item.batch !== 'All Batches' ? batchIdByName.get(item.batch) || null : null;
      const { error } = await supabase.from('schedules').insert({
        day: item.day,
        batch_id: batchId,
        teacher: item.teacher.trim(),
        topic: item.topic.trim(),
      });
      if (error) throw error;
      await addNotification({
        title: 'Schedule Updated',
        message: `${item.day}: ${item.topic} (${item.teacher}).`,
        targetBatch: item.batch,
        type: 'schedule',
      });
      await loadWorkspaceData(session.user.id);
      showToast('Lecture added to class schedule');
    } catch (err) {
      showToast(err.message || 'Failed to add lecture', 'error');
    }
  };

  const updateSchedule = async (id, updates) => {
    try {
      const batchId =
        updates.batch && updates.batch !== 'All Batches'
          ? batchIdByName.get(updates.batch) || null
          : null;
      const { error } = await supabase
        .from('schedules')
        .update({
          day: updates.day,
          batch_id: batchId,
          teacher: updates.teacher.trim(),
          topic: updates.topic.trim(),
        })
        .eq('id', id);
      if (error) throw error;
      await loadWorkspaceData(session.user.id);
      showToast('Class schedule updated');
    } catch (err) {
      showToast(err.message || 'Failed to update schedule', 'error');
    }
  };

  const deleteSchedule = async (id) => {
    try {
      const { error } = await supabase.from('schedules').delete().eq('id', id);
      if (error) throw error;
      setSchedules((prev) => prev.filter((s) => s.id !== id));
      showToast('Lecture removed from schedule', 'info');
    } catch (err) {
      showToast(err.message || 'Failed to delete lecture', 'error');
    }
  };

  // Staff/Owner: Documents CRUD (with real Supabase Storage!)
  const sendDocument = async (doc) => {
    try {
      let storagePath = null;
      if (doc.fileObject) {
        storagePath = await uploadDocumentFile(doc.fileObject);
      }
      const batchId =
        doc.batch && doc.batch !== 'All Batches' ? batchIdByName.get(doc.batch) || null : null;
      const { error } = await supabase.from('documents').insert({
        title: doc.title,
        description: doc.description || '',
        batch_id: batchId,
        file_type: doc.fileType || 'NOTE',
        file_name: doc.fileName || '',
        file_size: doc.fileSize || '',
        storage_path: storagePath,
        external_url: doc.externalUrl || '',
        content_text: doc.contentText || '',
        uploaded_by: activeStaff?.name || 'Staff Member',
      });
      if (error) throw error;
      await addNotification({
        title: 'New Document Sent',
        message: `"${doc.title}" shared with ${doc.batch}.`,
        targetBatch: doc.batch,
        type: 'document',
      });
      await loadWorkspaceData(session.user.id);
      showToast(`Document sent to ${doc.batch}`);
    } catch (err) {
      showToast(err.message || 'Failed to send document', 'error');
    }
  };

  const deleteDocument = async (id) => {
    try {
      const target = documents.find((d) => d.id === id);
      const { error } = await supabase.from('documents').delete().eq('id', id);
      if (error) throw error;
      if (target?.storagePath) {
        await supabase.storage.from('steadfast-documents').remove([target.storagePath]);
      }
      setDocuments((prev) => prev.filter((d) => d.id !== id));
      showToast('Document deleted', 'info');
    } catch (err) {
      showToast(err.message || 'Failed to delete document', 'error');
    }
  };

  const downloadDocumentUrl = async (doc) => {
    if (doc.storagePath) {
      return getDocumentSignedUrl(doc.storagePath, 300);
    }
    return null;
  };

  // Staff/Owner: Multi-holder Awards CRUD
  const addAwardHolder = async (holder) => {
    try {
      const st = students.find((s) => s.id === holder.studentId);
      const meta = AWARD_CATEGORIES.find((c) => c.key === holder.category);
      const { error } = await supabase.from('awards').insert({
        category: holder.category,
        student_id: holder.studentId || null,
        student_name: holder.studentName,
        batch_name: holder.batch,
        photo_url: st?.photoUrl || null,
        avatar_color: st?.avatarColor || 'from-[#0b2c4d] to-[#0092a1]',
        period: holder.period || '',
        citation: holder.citation || '',
        updated_by: activeStaff?.name || 'Staff Member',
      });
      if (error) throw error;
      await addNotification({
        title: `${meta?.title || 'Award'} Announced`,
        message: `Congratulations to ${holder.studentName} (${holder.batch})!`,
        targetBatch: 'All Batches',
        type: 'award',
      });
      await loadWorkspaceData(session.user.id);
      showToast(`Added ${holder.studentName} to ${meta?.title || 'Award'}`);
    } catch (err) {
      showToast(err.message || 'Failed to add award holder', 'error');
    }
  };

  const updateAwardHolder = async (awardId, updates) => {
    try {
      const st = students.find((s) => s.id === updates.studentId);
      const { error } = await supabase
        .from('awards')
        .update({
          student_id: updates.studentId || null,
          student_name: updates.studentName,
          batch_name: updates.batch,
          photo_url: st?.photoUrl || null,
          period: updates.period || '',
          citation: updates.citation || '',
          updated_by: activeStaff?.name || 'Staff Member',
        })
        .eq('id', awardId);
      if (error) throw error;
      await loadWorkspaceData(session.user.id);
      showToast('Award holder details updated');
    } catch (err) {
      showToast(err.message || 'Failed to update award holder', 'error');
    }
  };

  const deleteAwardHolder = async (awardId) => {
    try {
      const { error } = await supabase.from('awards').delete().eq('id', awardId);
      if (error) throw error;
      setAwards((prev) => prev.filter((a) => a.id !== awardId));
      showToast('Award holder removed', 'info');
    } catch (err) {
      showToast(err.message || 'Failed to remove award holder', 'error');
    }
  };

  // Student self-profile update OR Staff/Owner editing student via Edge Function
  const updateStudent = async (id, updates) => {
    try {
      if (currentProfile?.role === 'student') {
        const safeUpdates = {};
        if (updates.phone !== undefined) safeUpdates.phone = updates.phone;
        if (updates.dob !== undefined) safeUpdates.dob = updates.dob;
        if (updates.guardian !== undefined) safeUpdates.guardian = updates.guardian;
        if (updates.address !== undefined) safeUpdates.address = updates.address;
        const { error } = await supabase
          .from('profiles')
          .update(safeUpdates)
          .eq('id', id);
        if (error) throw error;
        await loadWorkspaceData(session.user.id);
        showToast('Profile details saved');
        return;
      }

      let photoUrl = updates.photoUrl;
      if (photoUrl && photoUrl.startsWith('data:')) {
        photoUrl = await uploadAvatarFile(photoUrl, 'students');
      }

      const payload = { action: 'update_user', id };
      if (updates.name !== undefined) payload.name = updates.name;
      if (updates.email !== undefined) payload.email = updates.email;
      if (updates.phone !== undefined) payload.phone = updates.phone;
      if (updates.branch !== undefined) payload.branch = updates.branch;
      if (updates.batch !== undefined) payload.batch_id = batchIdByName.get(updates.batch) || null;
      if (updates.joinedDate !== undefined) payload.joined_date = updates.joinedDate;
      if (updates.batchDuration !== undefined) payload.batch_duration = updates.batchDuration;
      if (updates.dob !== undefined) payload.dob = updates.dob;
      if (updates.guardian !== undefined) payload.guardian = updates.guardian;
      if (updates.address !== undefined) payload.address = updates.address;
      if (updates.photoUrl !== undefined) payload.photo_url = photoUrl || null;
      if (updates.password) payload.password = updates.password;

      await invokeManageUsers(payload);
      await loadWorkspaceData(session.user.id);
      showToast('Student ID card details saved');
    } catch (err) {
      showToast(err.message || 'Failed to update student', 'error');
    }
  };

  const addStudent = async (studentData) => {
    try {
      let photoUrl = null;
      if (studentData.photoUrl && studentData.photoUrl.startsWith('data:')) {
        photoUrl = await uploadAvatarFile(studentData.photoUrl, 'students');
      }
      const batchId = batchIdByName.get(studentData.batch) || null;
      await invokeManageUsers({
        action: 'create_user',
        role: 'student',
        name: studentData.name,
        email: studentData.email,
        password: studentData.password || 'password123',
        phone: studentData.phone || '',
        branch: studentData.branch || 'English Speaking',
        batch_id: batchId,
        joined_date: studentData.joinedDate || new Date().toISOString().split('T')[0],
        batch_duration: studentData.batchDuration || '6 Months',
        photo_url: photoUrl,
      });
      await loadWorkspaceData(session.user.id);
      showToast(`${studentData.name} enrolled & login created!`);
    } catch (err) {
      showToast(err.message || 'Failed to add student', 'error');
    }
  };

  const deleteStudent = async (id) => {
    try {
      await invokeManageUsers({ action: 'delete_user', id });
      await loadWorkspaceData(session.user.id);
      showToast('Student removed', 'info');
    } catch (err) {
      showToast(err.message || 'Failed to remove student', 'error');
    }
  };

  // Batches CRUD
  const addBatch = async (batchName) => {
    const trimmed = batchName.trim();
    if (!trimmed) return false;
    try {
      const { error } = await supabase.from('batches').insert({ name: trimmed });
      if (error) throw error;
      await loadWorkspaceData(session.user.id);
      showToast(`Created "${trimmed}"`);
      return true;
    } catch (err) {
      showToast(err.message || 'Failed to create batch', 'error');
      return false;
    }
  };

  const renameBatch = async (oldName, nextName) => {
    const trimmed = nextName.trim();
    if (!trimmed) return false;
    if (trimmed === oldName) return true;
    const id = batchIdByName.get(oldName);
    if (!id) return false;
    try {
      const { error } = await supabase.from('batches').update({ name: trimmed }).eq('id', id);
      if (error) throw error;
      // Keep awards snapshot in sync
      await supabase.from('awards').update({ batch_name: trimmed }).eq('batch_name', oldName);
      await loadWorkspaceData(session.user.id);
      showToast(`Renamed "${oldName}" to "${trimmed}"`);
      return true;
    } catch (err) {
      showToast(err.message || 'Failed to rename batch', 'error');
      return false;
    }
  };

  const deleteBatch = async (batchName, reassignTo = null) => {
    if (batchRows.length <= 1) {
      showToast('At least one batch must remain', 'error');
      return false;
    }
    const oldId = batchIdByName.get(batchName);
    if (!oldId) return false;
    const fallbackName = reassignTo || batches.find((b) => b !== batchName);
    const fallbackId = batchIdByName.get(fallbackName);

    try {
      const affected = students.filter((s) => s.batch === batchName);
      if (affected.length > 0 && fallbackId) {
        const { error: mvErr } = await supabase
          .from('profiles')
          .update({ batch_id: fallbackId })
          .eq('batch_id', oldId);
        if (mvErr) throw mvErr;
        await supabase
          .from('awards')
          .update({ batch_name: fallbackName })
          .eq('batch_name', batchName);
      }
      const { error: delErr } = await supabase.from('batches').delete().eq('id', oldId);
      if (delErr) throw delErr;
      await loadWorkspaceData(session.user.id);
      showToast(
        affected.length > 0
          ? `Deleted "${batchName}" & moved ${affected.length} student${affected.length === 1 ? '' : 's'} to ${fallbackName}`
          : `Deleted "${batchName}"`,
        'info'
      );
      return true;
    } catch (err) {
      showToast(err.message || 'Failed to delete batch', 'error');
      return false;
    }
  };

  const extendStudentDuration = async (studentId, extraMonths, note = '') => {
    const monthsNum = Number(extraMonths);
    if (!monthsNum || monthsNum <= 0) {
      showToast('Enter a valid number of months to extend', 'error');
      return null;
    }
    const target = students.find((s) => s.id === studentId);
    if (!target) return null;
    const current = target.batchDuration || '6 Months';
    const match = String(current).match(/(\d+(?:\.\d+)?)\s*(year|month)/i);
    let updatedDuration;
    if (match) {
      const baseMonths = match[2].toLowerCase().startsWith('year')
        ? Number(match[1]) * 12
        : Number(match[1]);
      const nextTotal = baseMonths + monthsNum;
      updatedDuration = `${nextTotal} ${nextTotal === 1 ? 'Month' : 'Months'}`;
    } else {
      updatedDuration = `${current} (+${monthsNum} ${monthsNum === 1 ? 'Month' : 'Months'})`;
    }
    const totalExtended = (Number(target.extendedMonths) || 0) + monthsNum;
    const entry = {
      id: `ext-${Date.now()}`,
      addedMonths: monthsNum,
      previousDuration: current,
      newDuration: updatedDuration,
      note: note.trim(),
      date: new Date().toISOString().split('T')[0],
    };
    const nextNote = note.trim() || target.extensionNote || '';
    const nextHistory = [entry, ...(target.extensionHistory || [])];

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          batch_duration: updatedDuration,
          extended_months: totalExtended,
          extension_note: nextNote,
          extension_history: nextHistory,
        })
        .eq('id', studentId);
      if (error) throw error;

      await addNotification({
        title: 'Batch Duration Extended',
        message: `${target.name}'s batch duration updated to ${updatedDuration} (+${monthsNum} month${monthsNum === 1 ? '' : 's'}).`,
        targetBatch: target.batch,
        type: 'info',
      });

      await loadWorkspaceData(session.user.id);
      showToast(`Extended duration by +${monthsNum} ${monthsNum === 1 ? 'Month' : 'Months'}`);
      return {
        ...target,
        batchDuration: updatedDuration,
        extendedMonths: totalExtended,
        extensionNote: nextNote,
        extensionHistory: nextHistory,
      };
    } catch (err) {
      showToast(err.message || 'Failed to extend duration', 'error');
      return null;
    }
  };

  // Owner-only: Staff management CRUD via Edge Function
  const addStaffMember = async (memberData) => {
    if (!isOwner) {
      showToast('Only the Owner can add staff members', 'error');
      return false;
    }
    try {
      let photoUrl = null;
      if (memberData.photoUrl && memberData.photoUrl.startsWith('data:')) {
        photoUrl = await uploadAvatarFile(memberData.photoUrl, 'staff');
      }
      await invokeManageUsers({
        action: 'create_user',
        role: memberData.accessLevel === 'owner' ? 'owner' : 'staff',
        name: memberData.name,
        email: memberData.email,
        password: memberData.password || 'password123',
        designation: memberData.role || 'English Trainer',
        phone: memberData.phone || '',
        photo_url: photoUrl,
      });
      await loadWorkspaceData(session.user.id);
      showToast(
        `Added ${memberData.name} as ${memberData.accessLevel === 'owner' ? 'Owner' : 'Staff Member'}`
      );
      return true;
    } catch (err) {
      showToast(err.message || 'Failed to add staff member', 'error');
      return false;
    }
  };

  const updateStaffMember = async (id, updates) => {
    if (!isOwner) {
      showToast('Only the Owner can update staff members', 'error');
      return false;
    }
    try {
      let photoUrl = updates.photoUrl;
      if (photoUrl && photoUrl.startsWith('data:')) {
        photoUrl = await uploadAvatarFile(photoUrl, 'staff');
      }
      const payload = {
        action: 'update_user',
        id,
        role: updates.accessLevel,
        name: updates.name,
        email: updates.email,
        designation: updates.role,
        phone: updates.phone,
        photo_url: photoUrl || null,
      };
      if (updates.password && updates.password.trim()) {
        payload.password = updates.password.trim();
      }
      await invokeManageUsers(payload);
      await loadWorkspaceData(session.user.id);
      showToast('Staff account updated');
      return true;
    } catch (err) {
      showToast(err.message || 'Failed to update staff member', 'error');
      return false;
    }
  };

  const deleteStaffMember = async (id) => {
    if (!isOwner) {
      showToast('Only the Owner can remove staff members', 'error');
      return false;
    }
    try {
      await invokeManageUsers({ action: 'delete_user', id });
      await loadWorkspaceData(session.user.id);
      showToast('Team member removed', 'info');
      return true;
    } catch (err) {
      showToast(err.message || 'Failed to remove staff member', 'error');
      return false;
    }
  };

  // Keep loading splash visible until session/profile AND initial owner check resolve (prevents Login <-> Setup flash)
  const isAuthBooting =
    authLoading ||
    Boolean(session?.user && !currentProfile) ||
    (!session?.user && hasOwner === null);

  const value = {
    authLoading: isAuthBooting,
    dataLoading,
    hasOwner,
    students,
    staff,
    batches,
    attendanceSessions,
    schedules,
    documents,
    awards,
    notifications,
    currentUser,
    activeStudent,
    activeStaff,
    isOwner,
    toast,
    showToast,
    login,
    bootstrapOwner,
    sendPasswordReset,
    changeOwnPassword,
    submitRating,
    submitSupportMessage,
    logout,
    refreshData,
    getStudentAttendanceStats,
    saveAttendanceSession,
    addSchedule,
    updateSchedule,
    deleteSchedule,
    sendDocument,
    deleteDocument,
    downloadDocumentUrl,
    addAwardHolder,
    updateAwardHolder,
    deleteAwardHolder,
    updateStudent,
    addStudent,
    deleteStudent,
    addBatch,
    renameBatch,
    deleteBatch,
    extendStudentDuration,
    addStaffMember,
    updateStaffMember,
    deleteStaffMember,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
