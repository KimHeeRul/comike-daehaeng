import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { supabase } from "./lib/supabase";
import PricePage from "./pages/PricePage";
import ApplyPage from "./pages/ApplyPage";
import AdminPage from "./pages/AdminPage";

function AccessGate({ children }: { children: React.ReactNode }) {
  const [code, setCode] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("comike_access");
    if (saved === "true") {
      setIsAuthenticated(true);
    }
    setIsLoading(false);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const { data, error } = await supabase
      .from("access_codes")
      .select("code")
      .eq("code", code.trim())
      .eq("is_active", true)
      .single();

    if (error || !data) {
      setError("접속 코드가 올바르지 않습니다.");
    } else {
      localStorage.setItem("comike_access", "true");
      setIsAuthenticated(true);
    }
  };

  if (isLoading) {
    return null;
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#111C3A] flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl bg-[#0F1B35] border border-white/10 p-8 text-white shadow-2xl">
          <div className="text-center mb-8">
            <div className="text-3xl font-black">
              COMIKE<span className="text-[#D9304A]">.</span>
            </div>
            <p className="mt-3 text-sm text-gray-300">
              전용 접속 코드를 입력해 주세요
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="접속 코드 입력"
              className="w-full rounded-lg border border-white/20 bg-white/5 px-4 py-3 text-white placeholder-gray-400 focus:border-[#D9304A] focus:outline-none"
            />
            {error && (
              <p className="text-sm text-red-400 text-center">{error}</p>
            )}
            <button
              type="submit"
              className="w-full rounded-lg bg-[#D9304A] py-3 font-bold text-white transition hover:bg-[#EC3D59]"
            >
              입장하기
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

function HomePage() {
  return (
    <div className="min-h-screen bg-[#111C3A] text-white">
      <header className="relative z-30 border-b border-white/20 bg-[#0B1328] shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 sm:py-5">
          <Link to="/" className="text-xl font-black tracking-tight sm:text-2xl">
            COMIKE<span className="text-[#D9304A]">.</span>
          </Link>
          <div className="text-xs font-bold tracking-widest text-white sm:text-sm">
            JAPAN EVENT PURCHASE
          </div>
        </div>
      </header>

      <main>
        <section
          className="relative isolate flex min-h-[640px] items-center overflow-hidden bg-cover bg-center sm:min-h-[760px]"
          style={{ backgroundImage: "url('/comike-hall.webp')" }}
        >
          <div className="absolute inset-0 -z-10 bg-[#111C3A]/60" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#111C3A]/95 via-[#111C3A]/70 to-[#111C3A]/25" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#111C3A]/85 via-transparent to-[#111C3A]/15" />

          <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
            <div className="max-w-3xl">
              <div className="mb-6 inline-block rounded-full border border-white/40 bg-[#111C3A]/70 px-4 py-2 text-xs font-semibold text-white sm:mb-8 sm:px-5 sm:py-2.5 sm:text-sm">
                JAPAN COMIC MARKET
              </div>

              <h1 className="text-4xl font-black leading-tight sm:text-5xl md:text-7xl">
                일본 코미케
                <br />
                <span className="text-[#E63855]">구매대행</span>
              </h1>

              <p className="mt-6 text-base font-medium leading-7 text-white sm:mt-8 sm:text-lg sm:leading-9 md:text-xl">
                원하는 동인지와 굿즈,
                <br />
                현지에서 직접 구매해 드립니다.
              </p>

          <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:flex-wrap sm:gap-4">
  <Link
    to="/apply"
    className="group relative overflow-hidden rounded-xl bg-[#D9304A] px-8 py-4 text-center font-bold text-white shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl hover:bg-[#EC3D59]"
  >
    <span className="relative z-10">구매대행 신청하기 →</span>
  </Link>

  <Link
    to="/price"
    className="group rounded-xl border-2 border-white/60 bg-white/10 px-8 py-4 text-center font-bold text-white backdrop-blur-sm transition-all duration-300 hover:bg-white/20 hover:border-white hover:scale-105"
  >
    대행 가격 확인하기
  </Link>
</div>


            </div>

            <div className="mt-12 grid gap-3 sm:mt-20 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
              {[
                ["24시간", "문의 및 신청 가능"],
                ["100%", "대행 실패 시 환불"],
                ["기본 수령", "색지 및 기본 사은품"],
                ["간편 신청", "온라인 신청서 이용"],
              ].map(([title, description]) => (
                <div
                  key={title}
                  className="rounded-xl border border-white/40 bg-[#0F1B35]/95 p-5 shadow-2xl backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-white/70 hover:bg-[#1E2F55] sm:p-6"
                >
                  <div className="text-lg font-extrabold text-white sm:text-xl md:text-2xl">
                    {title}
                  </div>
                  <p className="mt-2 text-sm font-semibold text-gray-100 sm:mt-3">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 px-4 py-6 text-center text-xs text-gray-400 sm:px-6 sm:py-8 sm:text-sm">
        © COMIKE DAEHAENG. All rights reserved.
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AccessGate>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/price" element={<PricePage />} />
          <Route path="/apply" element={<ApplyPage />} />
          <Route path="/khr" element={<AdminPage />} />
        </Routes>
      </AccessGate>
    </BrowserRouter>
  );
}

export default App;