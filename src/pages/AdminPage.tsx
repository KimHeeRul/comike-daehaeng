import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type Application = {
  id: string;
  created_at: string;
  name: string;
  contact: string;
  booth_type: string;
  booth_location: string | null;
  artist_twitter: string | null;
  pixiv: string | null;
  items: string;
  quantity: string | null;
  address: string;
  note: string | null;
  status: string;
  admin_memo: string | null;
};

type AccessCode = {
  id: string;
  code: string;
  is_active: boolean;
  created_at: string;
};

const STATUS_OPTIONS = ["대기", "확인됨", "진행중", "완료"];

function AdminPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [accessCodes, setAccessCodes] = useState<AccessCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [newCode, setNewCode] = useState("");
  const [tab, setTab] = useState<"applications" | "codes">("applications");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Application>>({});
  const [memoInputs, setMemoInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    const saved = sessionStorage.getItem("comike_admin");
    if (saved === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  const fetchApplications = async () => {
    const { data } = await supabase
      .from("applications")
      .select("*")
      .order("created_at", { ascending: false });
    setApplications(data || []);
  };

  const fetchAccessCodes = async () => {
    const { data } = await supabase
      .from("access_codes")
      .select("*")
      .order("created_at", { ascending: false });
    setAccessCodes(data || []);
  };

  const exportToCSV = () => {
    if (applications.length === 0) {
      alert("내보낼 데이터가 없습니다.");
      return;
    }

    const headers = [
      "신청일시", "이름", "연락처", "부스종류", "부스위치",
      "작가트위터", "픽시브", "품목", "수량", "주소",
      "요청사항", "상태", "관리자메모"
    ];

    const rows = applications.map((app) => [
      new Date(app.created_at).toLocaleString("ko-KR"),
      app.name,
      app.contact,
      app.booth_type,
      app.booth_location || "",
      app.artist_twitter || "",
      app.pixiv || "",
      `"${(app.items || "").replace(/"/g, '""')}"`,
      app.quantity || "",
      `"${(app.address || "").replace(/"/g, '""')}"`,
      `"${(app.note || "").replace(/"/g, '""')}"`,
      app.status || "대기",
      `"${(app.admin_memo || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers, ...rows].map(row => row.join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `신청목록_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    const load = async () => {
      await Promise.all([fetchApplications(), fetchAccessCodes()]);
      setLoading(false);
    };
    load();
  }, [isAuthenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setChecking(true);
    setError("");

    const { data, error } = await supabase
      .from("admin_settings")
      .select("password")
      .eq("password", password)
      .single();

    setChecking(false);

    if (error || !data) {
      setError("비밀번호가 올바르지 않습니다.");
    } else {
      sessionStorage.setItem("comike_admin", "true");
      setIsAuthenticated(true);
    }
  };

  const updateStatus = async (id: string, newStatus: string) => {
    await supabase.from("applications").update({ status: newStatus }).eq("id", id);
    fetchApplications();
  };

  const deleteApplication = async (id: string) => {
    if (!confirm("정말 이 신청을 삭제하시겠습니까?")) return;
    await supabase.from("applications").delete().eq("id", id);
    fetchApplications();
  };

  const startEdit = (app: Application) => {
    setEditingId(app.id);
    setEditForm({
      name: app.name,
      contact: app.contact,
      booth_type: app.booth_type,
      booth_location: app.booth_location || "",
      artist_twitter: app.artist_twitter || "",
      pixiv: app.pixiv || "",
      items: app.items,
      quantity: app.quantity || "",
      address: app.address,
      note: app.note || "",
    });
  };

  const saveEdit = async (id: string) => {
    const { error } = await supabase
      .from("applications")
      .update({
        name: editForm.name,
        contact: editForm.contact,
        booth_type: editForm.booth_type,
        booth_location: editForm.booth_location || null,
        artist_twitter: editForm.artist_twitter || null,
        pixiv: editForm.pixiv || null,
        items: editForm.items,
        quantity: editForm.quantity || null,
        address: editForm.address,
        note: editForm.note || null,
      })
      .eq("id", id);

    if (error) {
      alert("저장 실패: " + error.message);
    } else {
      setEditingId(null);
      fetchApplications();
    }
  };

  const saveMemo = async (id: string) => {
    const memo = memoInputs[id] ?? "";
    await supabase.from("applications").update({ admin_memo: memo || null }).eq("id", id);
    fetchApplications();
    alert("메모가 저장되었습니다.");
  };

  const addCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;
    const { error } = await supabase.from("access_codes").insert([{ code: newCode.trim() }]);
    if (error) alert("코드 추가 실패: " + error.message);
    else {
      setNewCode("");
      fetchAccessCodes();
    }
  };

  const toggleCode = async (id: string, current: boolean) => {
    await supabase.from("access_codes").update({ is_active: !current }).eq("id", id);
    fetchAccessCodes();
  };

  const deleteCode = async (id: string) => {
    if (!confirm("정말 삭제하시겠습니까?")) return;
    await supabase.from("access_codes").delete().eq("id", id);
    fetchAccessCodes();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "대기": return "bg-gray-200 text-gray-800";
      case "확인됨": return "bg-blue-100 text-blue-800";
      case "진행중": return "bg-yellow-100 text-yellow-800";
      case "완료": return "bg-green-100 text-green-800";
      default: return "bg-gray-200";
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#111C3A] flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl bg-[#0F1B35] border border-white/10 p-8 text-white shadow-2xl">
          <div className="text-center mb-8">
            <div className="text-3xl font-black">COMIKE<span className="text-[#D9304A]">.</span></div>
            <p className="mt-3 text-sm text-gray-300">비밀번호를 입력해 주세요</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="비밀번호"
              className="w-full rounded-lg border border-white/20 bg-white/5 px-4 py-3 text-white placeholder-gray-400 focus:border-[#D9304A] focus:outline-none"
            />
            {error && <p className="text-sm text-red-400 text-center">{error}</p>}
            <button type="submit" disabled={checking} className="w-full rounded-lg bg-[#D9304A] py-3 font-bold text-white transition hover:bg-[#EC3D59] disabled:opacity-50">
              {checking ? "확인 중..." : "로그인"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 text-[#111C3A]">
      <header className="bg-[#111C3A] text-white">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 flex items-center justify-between">
          <div className="text-2xl font-black">COMIKE<span className="text-[#D9304A]">.</span></div>
          <button
            onClick={() => {
              sessionStorage.removeItem("comike_admin");
              setIsAuthenticated(false);
            }}
            className="text-sm text-gray-300 hover:text-white"
          >
            로그아웃
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex gap-2 mb-8">
          <button
            onClick={() => setTab("applications")}
            className={`px-5 py-2 rounded-lg font-bold ${tab === "applications" ? "bg-[#D9304A] text-white" : "bg-white border"}`}
          >
            신청 목록
          </button>
          <button
            onClick={() => setTab("codes")}
            className={`px-5 py-2 rounded-lg font-bold ${tab === "codes" ? "bg-[#D9304A] text-white" : "bg-white border"}`}
          >
            접속 코드 관리
          </button>
        </div>

        {loading ? (
          <p className="text-center">불러오는 중...</p>
        ) : tab === "applications" ? (
          <>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-black">신청 목록</h1>
                <p className="mt-2 text-gray-600">총 {applications.length}건</p>
              </div>
              <button
                onClick={exportToCSV}
                className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-600"
              >
                엑셀로 다운로드
              </button>
            </div>

            {applications.length === 0 ? (
              <p className="mt-10 text-center text-gray-500">아직 신청이 없습니다.</p>
            ) : (
              <div className="mt-8 space-y-6">
                {applications.map((app) => (
                  <div key={app.id} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        {editingId === app.id ? (
                          <input
                            value={editForm.name || ""}
                            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                            className="text-lg font-bold border rounded px-2 py-1 w-full"
                          />
                        ) : (
                          <div className="text-lg font-bold">{app.name}</div>
                        )}
                        {editingId === app.id ? (
                          <input
                            value={editForm.contact || ""}
                            onChange={(e) => setEditForm({ ...editForm, contact: e.target.value })}
                            className="text-sm text-gray-500 border rounded px-2 py-1 w-full mt-1"
                          />
                        ) : (
                          <div className="text-sm text-gray-500">{app.contact}</div>
                        )}
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <select
                          value={app.status || "대기"}
                          onChange={(e) => updateStatus(app.id, e.target.value)}
                          className={`rounded-lg px-3 py-1.5 text-sm font-bold border-0 ${getStatusColor(app.status || "대기")}`}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        {editingId === app.id ? (
                          <>
                            <button onClick={() => saveEdit(app.id)} className="rounded-lg bg-green-500 px-3 py-1.5 text-sm font-bold text-white">저장</button>
                            <button onClick={() => setEditingId(null)} className="rounded-lg bg-gray-400 px-3 py-1.5 text-sm font-bold text-white">취소</button>
                          </>
                        ) : (
                          <button onClick={() => startEdit(app)} className="rounded-lg bg-blue-500 px-3 py-1.5 text-sm font-bold text-white">편집</button>
                        )}
                        <button onClick={() => deleteApplication(app.id)} className="rounded-lg bg-red-500 px-3 py-1.5 text-sm font-bold text-white">삭제</button>
                        <div className="text-sm text-gray-500">{new Date(app.created_at).toLocaleString("ko-KR")}</div>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                      <div>
                        <span className="font-bold">부스 종류:</span>{" "}
                        {editingId === app.id ? (
                          <select
                            value={editForm.booth_type || ""}
                            onChange={(e) => setEditForm({ ...editForm, booth_type: e.target.value })}
                            className="border rounded px-2 py-1"
                          >
                            <option>일반 부스</option>
                            <option>생일 부스</option>
                            <option>유사벽 부스</option>
                            <option>벽 부스</option>
                            <option>셔터 부스</option>
                          </select>
                        ) : (
                          app.booth_type
                        )}
                      </div>
                      <div>
                        <span className="font-bold">부스위치:</span>{" "}
                        {editingId === app.id ? (
                          <input
                            value={editForm.booth_location || ""}
                            onChange={(e) => setEditForm({ ...editForm, booth_location: e.target.value })}
                            className="border rounded px-2 py-1 w-full"
                          />
                        ) : (
                          app.booth_location || "-"
                        )}
                      </div>
                      <div>
                        <span className="font-bold">작가 트위터:</span>{" "}
                        {editingId === app.id ? (
                          <input
                            value={editForm.artist_twitter || ""}
                            onChange={(e) => setEditForm({ ...editForm, artist_twitter: e.target.value })}
                            className="border rounded px-2 py-1 w-full"
                          />
                        ) : (
                          app.artist_twitter || "-"
                        )}
                      </div>
                      <div>
                        <span className="font-bold">픽시브:</span>{" "}
                        {editingId === app.id ? (
                          <input
                            value={editForm.pixiv || ""}
                            onChange={(e) => setEditForm({ ...editForm, pixiv: e.target.value })}
                            className="border rounded px-2 py-1 w-full"
                          />
                        ) : (
                          app.pixiv || "-"
                        )}
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="font-bold text-sm">원하는 품목</div>
                      {editingId === app.id ? (
                        <textarea
                          value={editForm.items || ""}
                          onChange={(e) => setEditForm({ ...editForm, items: e.target.value })}
                          rows={3}
                          className="mt-1 w-full border rounded px-2 py-1 text-sm"
                        />
                      ) : (
                        <p className="mt-1 whitespace-pre-wrap text-sm">{app.items}</p>
                      )}
                    </div>

                    <div className="mt-2 text-sm">
                      <span className="font-bold">수량:</span>{" "}
                      {editingId === app.id ? (
                        <input
                          value={editForm.quantity || ""}
                          onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })}
                          className="border rounded px-2 py-1"
                        />
                      ) : (
                        app.quantity || "-"
                      )}
                    </div>

                    <div className="mt-4">
                      <div className="font-bold text-sm">배송 주소</div>
                      {editingId === app.id ? (
                        <textarea
                          value={editForm.address || ""}
                          onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                          rows={2}
                          className="mt-1 w-full border rounded px-2 py-1 text-sm"
                        />
                      ) : (
                        <p className="mt-1 whitespace-pre-wrap text-sm">{app.address}</p>
                      )}
                    </div>

                    <div className="mt-4">
                      <div className="font-bold text-sm">추가 요청사항</div>
                      {editingId === app.id ? (
                        <textarea
                          value={editForm.note || ""}
                          onChange={(e) => setEditForm({ ...editForm, note: e.target.value })}
                          rows={2}
                          className="mt-1 w-full border rounded px-2 py-1 text-sm"
                        />
                      ) : (
                        <p className="mt-1 whitespace-pre-wrap text-sm">{app.note || "-"}</p>
                      )}
                    </div>

                    <div className="mt-4 pt-4 border-t">
                      <div className="font-bold text-sm text-blue-600">관리자 메모</div>
                      <textarea
                        value={memoInputs[app.id] ?? app.admin_memo ?? ""}
                        onChange={(e) => setMemoInputs({ ...memoInputs, [app.id]: e.target.value })}
                        rows={2}
                        className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                        placeholder="내부용 메모를 입력하세요"
                      />
                      <button
                        onClick={() => saveMemo(app.id)}
                        className="mt-2 rounded-lg bg-blue-500 px-4 py-2 text-sm font-bold text-white hover:bg-blue-600"
                      >
                        메모 저장
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <h1 className="text-3xl font-black">접속 코드 관리</h1>
            <form onSubmit={addCode} className="mt-6 flex gap-3">
              <input
                type="text"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                placeholder="새 접속 코드 입력"
                className="flex-1 rounded-lg border border-gray-300 px-4 py-3 focus:border-[#D9304A] focus:outline-none"
              />
              <button type="submit" className="rounded-lg bg-[#D9304A] px-6 py-3 font-bold text-white hover:bg-[#EC3D59]">추가</button>
            </form>
            <div className="mt-8 space-y-3">
              {accessCodes.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-xl border bg-white p-4 shadow-sm">
                  <div>
                    <div className="font-bold text-lg">{item.code}</div>
                    <div className="text-sm text-gray-500">
                      {item.is_active ? "활성" : "비활성"} · {new Date(item.created_at).toLocaleDateString("ko-KR")}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleCode(item.id, item.is_active)}
                      className={`px-4 py-2 rounded-lg text-sm font-bold ${item.is_active ? "bg-gray-200" : "bg-green-500 text-white"}`}
                    >
                      {item.is_active ? "비활성화" : "활성화"}
                    </button>
                    <button onClick={() => deleteCode(item.id)} className="px-4 py-2 rounded-lg bg-red-500 text-white text-sm font-bold">삭제</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default AdminPage;