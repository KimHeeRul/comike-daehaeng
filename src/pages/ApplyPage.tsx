import { useState } from "react";
import { supabase } from "../lib/supabase";

function ApplyPage() {
  const [form, setForm] = useState({
    name: "",
    contact: "",
    boothType: "일반 부스",
    boothLocation: "",
    artistTwitter: "",
    pixiv: "",
    items: "",
    quantity: "",
    address: "",
    note: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.from("applications").insert([
      {
        name: form.name,
        contact: form.contact,
        booth_type: form.boothType,
        booth_location: form.boothLocation || null,
        artist_twitter: form.artistTwitter || null,
        pixiv: form.pixiv || null,
        items: form.items,
        quantity: form.quantity || null,
        address: form.address,
        note: form.note || null,
      },
    ]);

    setLoading(false);

    if (error) {
      setError("신청 중 오류가 발생했습니다. 다시 시도해 주세요.");
      console.error(error);
    } else {
      // ntfy 알림
 try {
  await fetch("https://ntfy.sh/comike-alert-khr", {
    method: "POST",
    body: `새 신청이 들어왔습니다!\n\n이름: ${form.name}\n연락처: ${form.contact}\n부스: ${form.boothType}\n위치: ${form.boothLocation || "-"}\n품목: ${form.items}`,
  });
} catch (e) {
  console.error("ntfy 알림 실패", e);
}

      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#111C3A] flex items-center justify-center px-4 text-white">
        <div className="max-w-md text-center">
          <h1 className="text-3xl font-black">신청이 완료되었습니다</h1>
          <p className="mt-4 text-gray-300">
            확인 후 운영자가 연락드리겠습니다.
          </p>
          <a
            href="/"
            className="mt-8 inline-block rounded-lg bg-[#D9304A] px-8 py-3 font-bold"
          >
            메인으로 돌아가기
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#111C3A]">
      <header className="border-b border-gray-200 bg-[#111C3A] text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 sm:py-5">
          <a href="/" className="text-xl font-black tracking-tight sm:text-2xl">
            COMIKE<span className="text-[#D9304A]">.</span>
          </a>
          <div className="text-xs font-bold tracking-widest sm:text-sm">
            JAPAN EVENT PURCHASE
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-xs font-bold tracking-widest text-[#D9304A] sm:text-sm">
          APPLY
        </p>
        <h1 className="mt-3 text-3xl font-black sm:text-4xl">
          구매대행 신청
        </h1>
        <p className="mt-4 text-gray-600">
          아래 내용을 작성해 주시면 확인 후 연락드리겠습니다.
        </p>

        <form onSubmit={handleSubmit} className="mt-10 space-y-6">
          <div>
            <label className="block text-sm font-bold">이름 / 닉네임</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-[#D9304A] focus:outline-none"
              placeholder="신청자 이름을 입력해 주세요"
            />
          </div>

          <div>
            <label className="block text-sm font-bold">연락처 (카카오톡 또는 전화번호)</label>
            <input
              type="text"
              name="contact"
              value={form.contact}
              onChange={handleChange}
              required
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-[#D9304A] focus:outline-none"
              placeholder="카카오톡 ID 또는 전화번호"
            />
          </div>

          <div>
            <label className="block text-sm font-bold">부스 종류</label>
            <select
              name="boothType"
              value={form.boothType}
              onChange={handleChange}
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-[#D9304A] focus:outline-none"
            >
              <option>일반 부스</option>
              <option>생일 부스</option>
              <option>유사벽 부스</option>
              <option>벽 부스</option>
              <option>셔터 부스</option>
            </select>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
            <h3 className="font-bold text-lg mb-4">부스 정보</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold">부스위치</label>
                <input
                  type="text"
                  name="boothLocation"
                  value={form.boothLocation}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-[#D9304A] focus:outline-none"
                  placeholder="예: 동1홀 A-12 또는 서2홀 등"
                />
              </div>
              <div>
                <label className="block text-sm font-bold">작가 트위터(가능한 입력)</label>
                <input
                  type="text"
                  name="artistTwitter"
                  value={form.artistTwitter}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-[#D9304A] focus:outline-none"
                  placeholder="예: @artist_id"
                />
              </div>
              <div>
                <label className="block text-sm font-bold">픽시브(선택)</label>
                <input
                  type="text"
                  name="pixiv"
                  value={form.pixiv}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-[#D9304A] focus:outline-none"
                  placeholder="픽시브 링크 또는 ID"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold">원하는 품목</label>
            <textarea
              name="items"
              value={form.items}
              onChange={handleChange}
              required
              rows={4}
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-[#D9304A] focus:outline-none"
              placeholder="예: ○○ 동인지 1권, △△ 굿즈 2개 등 자세히 적어주세요"
            />
          </div>

          <div>
            <label className="block text-sm font-bold">수량</label>
            <input
              type="text"
              name="quantity"
              value={form.quantity}
              onChange={handleChange}
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-[#D9304A] focus:outline-none"
              placeholder="예: 1권, 2개 등"
            />
          </div>

          <div>
            <label className="block text-sm font-bold">배송 받을 주소</label>
            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              required
              rows={3}
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-[#D9304A] focus:outline-none"
              placeholder="받으실 주소를 정확히 입력해 주세요"
            />
          </div>

          <div>
            <label className="block text-sm font-bold">추가 요청사항 (선택)</label>
            <textarea
              name="note"
              value={form.note}
              onChange={handleChange}
              rows={3}
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-[#D9304A] focus:outline-none"
              placeholder="특별히 요청하실 내용이 있으면 적어주세요"
            />
          </div>

          {error && (
            <p className="text-sm text-red-500 text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#D9304A] py-4 font-bold text-white shadow-lg transition hover:bg-[#EC3D59] disabled:opacity-50"
          >
            {loading ? "신청 중..." : "신청하기"}
          </button>
        </form>
      </main>

      <footer className="border-t border-gray-200 px-4 py-8 text-center text-sm text-gray-500">
        © COMIKE DAEHAENG. All rights reserved.
      </footer>
    </div>
  );
}

export default ApplyPage;