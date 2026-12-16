function PricePage() {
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

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-xs font-bold tracking-widest text-[#D9304A] sm:text-sm">
          PRICE GUIDE
        </p>
        <h1 className="mt-3 text-3xl font-black sm:text-4xl">
          대행 가격 안내
        </h1>
        <p className="mt-4 max-w-2xl text-gray-600">
          아래 가격은 기본 대행료 기준입니다.</p>
          <p>실제 금액은 부스 종류,인기도, 구매 품목, 배송 방법에 따라 달라질 수 있습니다.</p>
         
     

        {/* 부스별 가격 카드 */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "일반 부스",
              price: "15,000원",
              desc: "일반 섬 부스 기준",
            },
        
            {
              title: "생일 부스",
              price: "20,000원",
              desc: "생일 부스 전용 대행료",
           
            },
                {
              title: "유사벽 부스",
              price: "25,000원",
              desc: "유사벽 부스 대행료",
            },
            {
              title: "벽 부스",
              price: "30,000원~",
              desc: "상담 부탁드립니다",
            },
            {
              title: "셔터 부스",
              price: "상담 후 안내",
              desc: "품목에 따라 별도 상담",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-gray-200 bg-gray-50 p-6 shadow-sm"
            >
              <h2 className="text-xl font-bold">{item.title}</h2>
              <div className="mt-4 text-3xl font-black text-[#D9304A]">
                {item.price}
              </div>
              <p className="mt-3 text-sm text-gray-600">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* 추가 안내 */}
        <div className="mt-12 rounded-xl border border-gray-200 bg-gray-50 p-6">
          <h3 className="text-lg font-bold">추가 안내 사항</h3>
          <ul className="mt-4 space-y-2 text-sm text-gray-700">
            <li>• 대행 실패 시 100% 환불됩니다.</li>
            <li>• 기본 수령 품목(색지, 기본 사은품)은 별도 비용 없이 포함됩니다.</li>
            <li>• 배송비는 실비로 별도 청구됩니다.</li>
            <li>• 정확한 견적은 신청 후 확인 가능합니다.</li>
            <li>• 벽 부스는 품목과 상황에 따라 상담 후 최종 금액이 결정됩니다.</li>
          </ul>
        </div>

        <div className="mt-10 text-center">
          <a
            href="/apply"
            className="inline-block rounded-lg bg-[#D9304A] px-8 py-4 font-bold text-white shadow-lg transition hover:bg-[#EC3D59]"
          >
            구매대행 신청하기 →
          </a>
        </div>
      </main>

      <footer className="border-t border-gray-200 px-4 py-8 text-center text-sm text-gray-500">
        © COMIKE DAEHAENG. All rights reserved.
      </footer>
    </div>
  );
}

export default PricePage;