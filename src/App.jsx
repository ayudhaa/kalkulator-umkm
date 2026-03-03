import React, { useState, useEffect } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import Notiflix from "notiflix";
export default function App() {
  const [bahan, setBahan] = useState(0);
  const [kemasan, setKemasan] = useState(0);
  const [operasional, setOperasional] = useState(0);
  const [profitTarget, setProfitTarget] = useState(30);
  const [diskon, setDiskon] = useState(0);
  const [jumlahProduk, setJumlahProduk] = useState(1);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("umkmData");
    if (saved) {
      const data = JSON.parse(saved);
      setBahan(data.bahan || 0);
      setKemasan(data.kemasan || 0);
      setOperasional(data.operasional || 0);
      setProfitTarget(data.profitTarget || 30);
      setDiskon(data.diskon || 0);
      setJumlahProduk(data.jumlahProduk || 1);
      setDarkMode(data.darkMode || false);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "umkmData",
      JSON.stringify({
        bahan,
        kemasan,
        operasional,
        profitTarget,
        diskon,
        jumlahProduk,
        darkMode,
      })
    );
  }, [bahan, kemasan, operasional, profitTarget, diskon, jumlahProduk, darkMode]);

  const totalModal =
    (Number(bahan) + Number(kemasan) + Number(operasional)) * jumlahProduk;

  const hargaSebelumDiskon =
    totalModal + (totalModal * profitTarget) / 100;

  const hargaSetelahDiskon =
    hargaSebelumDiskon - (hargaSebelumDiskon * diskon) / 100;

  const keuntunganBersih =
    hargaSetelahDiskon - totalModal;

  const margin =
    totalModal > 0
      ? ((keuntunganBersih / totalModal) * 100).toFixed(1)
      : 0;

  const breakEven =
    keuntunganBersih > 0
      ? Math.ceil(totalModal / (hargaSetelahDiskon / jumlahProduk))
      : 0;

  const exportPDF = async () => {
    if (
        Number(bahan) === 0 &&
        Number(kemasan) === 0 &&
        Number(operasional) === 0
    ) {
        Notiflix.Report.warning(
        "Data Kosong",
        "Silakan isi minimal salah satu biaya terlebih dahulu sebelum export PDF.",
        "Ok"
        );
        return;
    }

    const element = document.getElementById("invoice");
    const canvas = await html2canvas(element);
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF();
    pdf.addImage(imgData, "PNG", 10, 10, 180, 0);
    pdf.save("invoice-umkm.pdf");
  };

  return (
    <div
        className={`${
            darkMode ? "dark bg-gray-900" : "bg-gray-100"
        } min-h-screen transition-all duration-700 ease-in-out flex justify-center items-center p-4`}
        >
      <div className="bg-white dark:bg-gray-800 text-black dark:text-white shadow-2xl rounded-2xl p-6 w-full max-w-md transition-all duration-500 ease-in-out transform">

        <div className="flex justify-between items-center mb-4">
          <h1 className="text-xl font-bold">
            💰Kalkulator UMKM
          </h1>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="relative w-12 h-12 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 transition-all duration-500 ease-in-out hover:scale-110"
            >
            <span
                className={`absolute text-xl transition-all duration-500 ${
                darkMode
                    ? "rotate-0 scale-100 opacity-100"
                    : "rotate-180 scale-0 opacity-0"
                }`}
            >
                🌙
            </span>

            <span
                className={`absolute text-xl transition-all duration-500 ${
                darkMode
                    ? "rotate-180 scale-0 opacity-0"
                    : "rotate-0 scale-100 opacity-100"
                }`}
            >
                ☀️
            </span>
            </button>
        </div>

        <div className="space-y-3">

          <Input label="Modal Bahan" value={bahan} setValue={setBahan} />
          <Input label="Biaya Kemasan" value={kemasan} setValue={setKemasan} />
          <Input label="Biaya Operasional" value={operasional} setValue={setOperasional} />
          <Input label="Target Profit (%)" value={profitTarget} setValue={setProfitTarget} />
          <Input label="Diskon (%)" value={diskon} setValue={setDiskon} />
          <Input label="Jumlah Produk" value={jumlahProduk} setValue={setJumlahProduk} />

        </div>

        <div
          id="invoice"
          className="mt-6 bg-gray-50 dark:bg-gray-700 text-black dark:text-white rounded-xl p-4 space-y-2 text-sm"
        >
          <Result label="Total Modal" value={format(totalModal)} />
          <Result label="Harga Jual (Sebelum Diskon)" value={format(hargaSebelumDiskon)} />
          <Result label="Harga Setelah Diskon" value={format(hargaSetelahDiskon)} />
          <Result label="Keuntungan Bersih" value={format(keuntunganBersih)} />
          <Result label="Margin (%)" value={`${margin}%`} />
          <Result label="Break Even (Qty)" value={breakEven} />
        </div>

        <button
          onClick={exportPDF}
          className="mt-4 w-full bg-gray-500 text-white py-2 rounded-xl hover:scale-105 transition-transform"
        >
          Export PDF Invoice
        </button>
        <p className="mt-6 text-center text-xs opacity-70 transition-all duration-500">
        made with❤️
        </p>
      </div>
    </div>
  );
}

function Input({ label, value, setValue }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">
        {label}
      </label>
      <input
        type="number"
        className="w-full border rounded-xl px-4 py-2 bg-white dark:bg-gray-600 text-black dark:text-white focus:ring-2 focus:ring-gray-400 outline-none transition-all"
        value={value}
        onFocus={() => {
          if (Number(value) === 0) setValue("");
        }}
        onBlur={() => {
          if (value === "" || value === null) setValue(0);
        }}
        onChange={(e) => setValue(e.target.value)}
      />
    </div>
  );
}

function Result({ label, value }) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

function format(number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
  }).format(number);
}