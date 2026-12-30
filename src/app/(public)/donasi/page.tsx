import { Metadata } from "next";
import { SITUS } from "@/lib/site";
import { esc } from "@/lib/format";
import { svgArrow, svgUpRight } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Dukung Mangga Zine",
  description: "Dukung keberlangsungan program dan kemandirian kolektif Mangga Zine melalui donasi Anda.",
};

const PROGRAM = [
  "Penerbitan Zine Mangga (edisi cetak dan daring)",
  "Lapak buku dan ruang baca keliling",
  "Bengkel zine dan kelas menulis warga",
  "Riset dan liputan isu-isu hak warga Indramayu",
];

export default function Donasi() {
  return (
    <>
      <section className="rub-head donasi-head">
        <div className="wrap wrap-narrow">
          <p className="kicker mono">Dukung Kolektif</p>
          <div className="rub-head-row">
            <h1 className="rub-title display">Menopang Keberlangsungan Mangga Zine</h1>
            <p className="rub-desc">Mangga Zine beroperasi 100% mandiri dan non-komersil. Dukungan pembaca menopang program kolektif kami di Indramayu.</p>
          </div>
        </div>
      </section>

      <section className="section section-donasi" aria-labelledby="donasi-title">
        <div className="wrap wrap-narrow donasi-grid">
          <div className="prose">
            <h2 id="donasi-title" className="sr-only">Program dan cara berdonasi</h2>
            <p>Selama ini Mangga Zine beroperasi 100% mandiri dan non komersil. Kami percaya bahwa membangun gerakan sosial dan politik yang kuat sungguh butuh kerja kolektif yang solid, dan kami percaya Mangga Zine akan terus bisa hadir sebagai media yang berada di sisi publik dengan dukungan dari pembaca.</p>
            <p>Kami meminta dukungan Anda dalam menopang keberlangsungan program-program Mangga Zine dengan memberikan donasi. Setiap dukungan digunakan sepenuhnya untuk program-program kolektif:</p>
            <ol className="kirim-list">
              {PROGRAM.map((p, i) => (
                <li key={i}>
                  <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                  <span>{p}</span>
                </li>
              ))}
            </ol>
          </div>

          <aside className="donasi-cta" aria-label="Cara berdonasi">
            <p className="mono donasi-cta-kicker">Cara Berdonasi</p>
            <p>Untuk saat ini, konfirmasi dan detail metode donasi (transfer bank, QRIS, atau kanal pembayaran lain) dapat disepakati langsung dengan kolektif.</p>
            <p>Sapa kami lewat DM Instagram <a href={SITUS.ig} target="_blank" rel="noopener">{esc(SITUS.igHandle)}</a> atau email ke <a href={`mailto:${SITUS.email}`}>{esc(SITUS.email)}</a>, dan tuliskan niat donasi Anda. Kami akan mengirimkan petunjuk transfer — nominal berapapun sangat berarti bagi kami.</p>
            <div className="band-actions">
              <a className="btn btn-primary" href={SITUS.ig} target="_blank" rel="noopener">DM Instagram <span dangerouslySetInnerHTML={{ __html: svgUpRight }} /></a>
              <a className="btn btn-outline" href={`mailto:${SITUS.email}`}>Email Redaksi <span dangerouslySetInnerHTML={{ __html: svgArrow }} /></a>
            </div>
          </aside>
        </div>
        <div className="wrap wrap-narrow">
          <p className="form-note mono donasi-note">Mangga Zine beroperasi mandiri dan non komersil. Donasi adalah dukungan sukarela dari pembaca untuk keberlangsungan gerakan publik.</p>
        </div>
      </section>
    </>
  );
}
