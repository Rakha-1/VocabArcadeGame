/**
 * ==============================================================
 * VOCAB ARCADE: DUAL LANGUAGE WORD CONNECT & LEARNING HUB
 * Master Production Script (script.js)
 * 
 * Major Features & Clean Restoration:
 * 1. Default Cool Dark Blue & Deep Black Palette (#0a0e17 / #151e33).
 * 2. Animated Gems Count-up: Smoothly animates numbers with a pulse scale effect.
 * 3. Music/Song toggle completely removed from header.
 * 4. Zero Native Browser Alerts: Uses CustomUI.alert, confirm, and toast.
 * 5. Advanced Tebak Gambar:
 *    - 4 Difficulty Tiers: Easy, Normal, Hard, Extreme.
 *    - Visual Rebus Puzzle Mechanics: Multiple images with strikethrough letters.
 *    - Direct 'Enter' key submission support.
 * 6. Separated Background Archives: Independent progress & unlocks for
 *    Bahasa Indonesia and English modes.
 * 7. Dual Input & Seamless Line Connecting (Tap-to-Connect + Smooth Drag).
 * 8. Web Audio API Synthesizer & SpeechSynthesis TTS (id-ID & en-US).
 * 9. Truly Randomized Daily Quiz (A, B, C, D interchangeable).
 * 10. 3-Tier Prestigious Certificates & Fireworks Celebration.
 * ==============================================================
 */

(function () {
    'use strict';

    // ==========================================
    // 1. CUSTOM MODAL & TOAST NOTIFICATION SYSTEM
    // (Zero Native Browser Alerts or Confirms)
    // ==========================================
    const CustomUI = {
        toast(message, type = 'info') {
            const container = document.getElementById('toast-container');
            if (!container) return;
            const toast = document.createElement('div');
            toast.className = `toast-message ${type}`;
            toast.textContent = message;
            container.appendChild(toast);
            setTimeout(() => {
                toast.remove();
            }, 3000);
        },

        alert(message, title = 'Pemberitahuan', icon = '💡') {
            return new Promise((resolve) => {
                const overlay = document.getElementById('custom-modal-overlay');
                const titleEl = document.getElementById('custom-modal-title');
                const msgEl = document.getElementById('custom-modal-msg');
                const iconEl = document.getElementById('custom-modal-icon');
                const actionsEl = document.getElementById('custom-modal-actions');

                titleEl.textContent = title;
                msgEl.textContent = message;
                iconEl.textContent = icon;

                actionsEl.innerHTML = '';
                const okBtn = document.createElement('button');
                okBtn.className = 'btn-primary';
                okBtn.textContent = 'OK';
                okBtn.onclick = () => {
                    overlay.classList.remove('show');
                    resolve(true);
                };
                actionsEl.appendChild(okBtn);

                overlay.classList.add('show');
                okBtn.focus({ preventScroll: true });
            });
        },

    confirm(message, title = 'Konfirmasi', icon = '❓') {
            return new Promise((resolve) => {
                const overlay = document.getElementById('custom-modal-overlay');
                const titleEl = document.getElementById('custom-modal-title');
                const msgEl = document.getElementById('custom-modal-msg');
                const iconEl = document.getElementById('custom-modal-icon');
                const actionsEl = document.getElementById('custom-modal-actions');

                titleEl.textContent = title;
                msgEl.textContent = message;
                iconEl.textContent = icon;

                actionsEl.innerHTML = '';

                const cancelBtn = document.createElement('button');
                cancelBtn.className = 'btn-secondary';
                cancelBtn.textContent = 'Batal';
                cancelBtn.onclick = () => {
                    overlay.classList.remove('show');
                    resolve(false);
                };

                const okBtn = document.createElement('button');
                okBtn.className = 'btn-primary';
                okBtn.textContent = 'Ya, Lanjutkan';
                okBtn.onclick = () => {
                    overlay.classList.remove('show');
                    resolve(true);
                };

                actionsEl.appendChild(cancelBtn);
                actionsEl.appendChild(okBtn);

                overlay.classList.add('show');
                okBtn.focus({ preventScroll: true });
            });
        }
    };

    // ==========================================
    // 2. AUDIO & TEXT-TO-SPEECH (TTS) ENGINE
    // ==========================================
    class SoundEngine {
        constructor() {
            this.ctx = null;
            this.muted = false;
            this.synth = window.speechSynthesis;
            this.voiceId = null;
            this.voiceEn = null;

            if (this.synth) {
                this.loadVoices();
                if (speechSynthesis.onvoiceschanged !== undefined) {
                    speechSynthesis.onvoiceschanged = () => this.loadVoices();
                }
            }
        }

        initContext() {
            if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                this.ctx = new AudioCtx();
            }
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
        }

        loadVoices() {
            if (!this.synth) return;
            const voices = this.synth.getVoices();
            this.voiceId = voices.find(v => v.lang.startsWith('id') || v.lang.includes('ID')) || null;
            this.voiceEn = voices.find(v => (v.lang.startsWith('en') || v.lang.includes('US') || v.lang.includes('GB')) && !v.name.includes('Google')) 
                         || voices.find(v => v.lang.startsWith('en')) || null;
        }

        toggleMute() {
            this.muted = !this.muted;
            return this.muted;
        }

        playTone(freq, type = 'sine', duration = 0.1, gainVal = 0.15) {
            if (this.muted) return;
            try {
                this.initContext();
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = type;
                osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
                gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start();
                osc.stop(this.ctx.currentTime + duration);
            } catch (e) {}
        }

        playSelect() {
            this.playTone(523.25, 'triangle', 0.08, 0.1);
        }

        playLetterConnect(index = 0) {
            const scale = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
            const freq = scale[Math.min(index, scale.length - 1)];
            this.playTone(freq, 'sine', 0.11, 0.14);
        }

        playWordSuccess() {
            if (this.muted) return;
            try {
                this.initContext();
                const now = this.ctx.currentTime;
                const chords = [523.25, 659.25, 783.99, 1046.50];
                chords.forEach((freq, idx) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(freq, now + idx * 0.06);
                    gain.gain.setValueAtTime(0.18, now + idx * 0.06);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.25);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now + idx * 0.06);
                    osc.stop(now + idx * 0.06 + 0.25);
                });
            } catch (e) {}
        }

        playBonusWord() {
            if (this.muted) return;
            try {
                this.initContext();
                const now = this.ctx.currentTime;
                [440, 554.37, 659.25, 880].forEach((freq, idx) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'square';
                    osc.frequency.setValueAtTime(freq, now + idx * 0.05);
                    gain.gain.setValueAtTime(0.08, now + idx * 0.05);
                    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.05 + 0.18);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now + idx * 0.05);
                    osc.stop(now + idx * 0.05 + 0.18);
                });
            } catch (e) {}
        }

        playGemCollect() {
            if (this.muted) return;
            try {
                this.initContext();
                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(987.77, now);
                osc.frequency.exponentialRampToValueAtTime(1318.51, now + 0.12);
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(now);
                osc.stop(now + 0.2);
            } catch (e) {}
        }

        playError() {
            if (this.muted) return;
            try {
                this.initContext();
                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(160, now);
                osc.frequency.setValueAtTime(130, now + 0.08);
                gain.gain.setValueAtTime(0.12, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(now);
                osc.stop(now + 0.2);
            } catch (e) {}
        }

        playShuffle() {
            if (this.muted) return;
            try {
                this.initContext();
                const now = this.ctx.currentTime;
                [440, 554.37, 659.25, 880, 1046.5].forEach((freq, idx) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(freq, now + idx * 0.04);
                    gain.gain.setValueAtTime(0.12, now + idx * 0.04);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.12);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now + idx * 0.04);
                    osc.stop(now + idx * 0.04 + 0.12);
                });
            } catch (e) {}
        }

        playLevelClear() {
            if (this.muted) return;
            try {
                this.initContext();
                const notes = [392.00, 523.25, 659.25, 783.99, 1046.50];
                const now = this.ctx.currentTime;
                notes.forEach((freq, idx) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(freq, now + idx * 0.1);
                    gain.gain.setValueAtTime(0.2, now + idx * 0.1);
                    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.1 + 0.4);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now + idx * 0.1);
                    osc.stop(now + idx * 0.1 + 0.4);
                });
            } catch (e) {}
        }

        playGrandFanfare() {
            if (this.muted) return;
            try {
                this.initContext();
                const notes = [
                    { f: 523.25, t: 0, d: 0.15 },
                    { f: 523.25, t: 0.15, d: 0.15 },
                    { f: 523.25, t: 0.30, d: 0.15 },
                    { f: 659.25, t: 0.45, d: 0.35 },
                    { f: 783.99, t: 0.80, d: 0.25 },
                    { f: 1046.50, t: 1.05, d: 0.7 }
                ];
                const now = this.ctx.currentTime;
                notes.forEach(n => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'square';
                    osc.frequency.setValueAtTime(n.f, now + n.t);
                    gain.gain.setValueAtTime(0.18, now + n.t);
                    gain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now + n.t);
                    osc.stop(now + n.t + n.d);
                });
            } catch (e) {}
        }

        speak(text, lang = 'id') {
            if (this.muted || !this.synth) return;
            try {
                this.initContext();
                this.synth.cancel();

                const utterance = new SpeechSynthesisUtterance(text);
                utterance.rate = 0.95;
                utterance.pitch = 1.02;

                if (lang === 'id' || lang === 'id-ID') {
                    utterance.lang = 'id-ID';
                    if (this.voiceId) utterance.voice = this.voiceId;
                } else {
                    utterance.lang = 'en-US';
                    if (this.voiceEn) utterance.voice = this.voiceEn;
                }

                this.synth.speak(utterance);
            } catch (err) {
                console.warn('TTS speak error:', err);
            }
        }
    }

    const Sound = new SoundEngine();

    // ==========================================
    // 3. MASTER DATASET (100 ID + 100 EN)
    // ==========================================
    const ID_MASTER_LEVELS = [
        { r: "PELANGI", w: ["PELANGI", "ELANG", "PANEL", "PAGI"], d: ["Lengkung spektrum warna-warni di langit akibat pembiasan sinar matahari.", "Burung pemangsa gagah berparuh bengkok dengan cengkeraman kuat.", "Sekelompok orang terpilih untuk membahas atau mengurus suatu hal.", "Waktu awal hari saat sang surya mulai terbit di ufuk timur."], b: ["LAGI", "GILA", "GALI", "NILA", "APEL"] },
        { r: "MENTARI", w: ["MENTARI", "TERIMA", "MITRA", "TENAR"], d: ["Matahari pembawa terang dan kehangatan bagi seluruh alam semesta.", "Menyambut atau memperoleh sesuatu dengan rasa syukur dan sukacita.", "Rekan seperjuangan, sahabat kerja sama, atau pasangan usaha.", "Dikenal luas oleh masyarakat banyak; populer dan masyhur."], b: ["TREN", "MAIN", "TANI", "RAME"] },
        { r: "BINTANG", w: ["BINTANG", "TIANG", "BIANG", "BINA"], d: ["Benda langit pemancar cahaya alami yang menghias angkasa malam.", "Tonggak kokoh penyangga bangunan atau kapal agar berdiri tegak.", "Kepala, induk, atau asal mula penyebab terjadinya sesuatu.", "Membangun, membimbing, dan memelihara agar tumbuh lebih baik."], b: ["BANG", "TANI", "BANI", "NABI"] },
        { r: "SAMUDRA", w: ["SAMUDRA", "MUARA", "DAMAR", "RUAS"], d: ["Lautan luas membentang yang menyatukan berbagai pulau dan benua.", "Ujung aliran sungai tempat pertemuan air tawar menuju ke lautan.", "Getah keras dari pohon tertentu untuk bahan perekat dan penerang.", "Bagian atau celah antara dua ruas sendi bambu atau jari tangan."], b: ["RUSA", "ARAS", "DARA", "ARUM"] },
        { r: "PUSTAKA", w: ["PUSTAKA", "PUSAT", "KASTA", "SUAKA"], d: ["Kitab atau buku sumber kearifan dan khazanah ilmu pengetahuan.", "Titik poros tengah atau tempat yang menjadi konsentrasi kegiatan.", "Tingkatan atau golongan derajat dalam tatanan masyarakat kuno.", "Tempat perlindungan aman bagi satwa langka atau orang buronan."], b: ["TAPAK", "KATAP", "PAKU", "PASU"] },
        { r: "SEKOLAH", w: ["SEKOLAH", "KELAS", "LEKAS", "SOLEH"], d: ["Lembaga pendidikan tempat menuntut ilmu dan membina budi pekerti.", "Ruang belajar bersama atau tingkatan jenjang dalam pendidikan.", "Bergerak dengan cepat tanpa menunda-nunda waktu pengerjaan.", "Taat dan patuh menjalankan perintah agama serta berbudi luhur."], b: ["OLES", "KOLA", "HELO", "KAOS"] },
        { r: "LENTERA", w: ["LENTERA", "TELAN", "NETRA", "TREN"], d: ["Pelita pembimbing arah dalam kegelapan malam yang tenang.", "Memasukkan makanan atau minuman dari mulut langsung ke kerongkongan.", "Indra penglihatan atau mata penatap keindahan alam sekitar.", "Kecenderungan mode atau gaya yang sedang populer digemari."], b: ["RELA", "TELA", "LEAN", "REAL"] },
        { r: "MAHAKARYA", w: ["MAHAKARYA", "KARYA", "MARAH", "KAMAR"], d: ["Karya seni monumental yang agung buah cipta anak bangsa.", "Hasil perbuatan, ciptaan, atau buah kreativitas akal budi.", "Gejolak rasa gusar di hati akibat ketidakadilan atau kekecewaan.", "Ruangan tertutup berpintu tempat beristirahat dan melepaskan lelah."], b: ["KAYA", "AYAH", "HAMA", "ARAH"] },
        { r: "NUSANTARA", w: ["NUSANTARA", "ANTARA", "SATUAN", "RANTAS"], d: ["Sebutan kepulauan tanah air tercinta dari Sabang sampai Merauke.", "Jarak pemisah di tengah-tengah dua benda, tempat, atau kurun waktu.", "Ukuran baku pembanding dalam matematika atau kesatuan kelompok.", "Putus benangnya karena lapuk atau sobek terpotong."], b: ["SANTA", "RATNA", "SURAT", "ARAN"] },
        { r: "KSATRIA", w: ["KSATRIA", "SATRIA", "TARIK", "TIKAR"], d: ["Pejuang gagah berani pelindung kebenaran, keadilan, dan kehormatan.", "Gelar bangsawan atau sosok kesatria pembela kaum lemah.", "Menghasung ke arah diri sendiri atau memikat hati orang lain.", "Anyaman daun pandan atau mendong tempat duduk lesehan."], b: ["KITA", "KIRA", "RAKIT", "ARTI"] },
        { r: "HARMONI", w: ["HARMONI", "ROMAN", "ROHANI", "NORMA"], d: ["Keselarasan nada, rasa, dan keindahan dalam kehidupan bermasyarakat.", "Cerita prosa fiksi panjang yang melukiskan liku kehidupan tokoh.", "Segala hal yang berkaitan dengan jiwa, batin, dan keimanan suci.", "Aturan atau patokan kaidah perilaku yang disepakati bersama."], b: ["MARI", "HARI", "MAIN", "OMAN"] },
        { r: "SEMESTA", w: ["SEMESTA", "SESAT", "SEMAT", "TEMA"], d: ["Seluruh jagat raya seisinya ciptaan Tuhan Yang Maha Esa.", "Menyimpang dari jalan yang benar atau kehilangan arah tujuan.", "Menyematkan jarum pentul atau menyisipkan tanda pada pakaian.", "Pokok pikiran atau gagasan utama yang mendasari suatu tulisan."], b: ["MASET", "SETA", "TAMES"] },
        { r: "BERDIKARI", w: ["BERDIKARI", "DEBAR", "DERIK", "KABIR"], d: ["Berdiri di atas kaki sendiri dengan penuh kedaulatan bangsa.", "Detak jantung yang bergetar kencang karena cemas atau gembira.", "Bunyi kertak benda patah atau suara jangkrik di malam hari.", "Sifat agung yang mulia, besar, atau menarik perhatian."], b: ["BARI", "BEDA", "KIRA", "KARI"] },
        { r: "PANCASILA", w: ["PANCASILA", "SALIN", "LIPAN", "PANAS"], d: ["Dasar falsafah luhur landasan pemersatu seluruh bangsa Indonesia.", "Menulis kembali naskah yang sama atau mengganti pakaian baru.", "Hewan berbuku-buku berkaki banyak dan bersengat racun di tanah.", "Suhu udara yang tinggi memancarkan energi terik sang mentari."], b: ["ASLI", "ALAS", "SAPA", "PALA"] },
        { r: "CERDAS", w: ["CERDAS", "DERAS", "REDA", "DERA"], d: ["Ketajaman akal budi pekerti dan keluasan wawasan berpikir kritis.", "Aliran air atau hembusan hujan lebat yang turun dengan sangat deras.", "Keadaan mulai tenang kembali atau berhentinya badai ribut.", "Pukulan keras cambuk atau cobaan tempaan berat dalam hidup."], b: ["DESA", "SERA", "SEDA"] },
        { r: "CAHAYA", w: ["CAHAYA", "AYAH", "ACAH", "CAYA"], d: ["Penerang gulita penunjuk jalan kebenaran di tengah kegelapan.", "Orang tua laki-laki pembimbing keluarga penuh ketegasan kasih.", "Berbuat pura-pura atau berlagak memancing perhatian orang.", "Rasa percaya atau pancaran sinar kemilau yang cemerlang."], b: ["HAYA", "CAH"] },
        { r: "BERSATU", w: ["BERSATU", "BERAT", "SURAT", "SERU"], d: ["Bergabung menjadi satu kesatuan yang kokoh, rukun, dan harmonis.", "Mempunyai bobot timbangan yang besar atau bermakna penting.", "Kertas bertulis pesan kabar berita penghubung silaturahmi.", "Ujaran nada lantang yang bersemangat menggetarkan suasana."], b: ["BATU", "RATU", "SATU", "TEBU", "BUAS", "RUTE"] },
        { r: "AMANAH", w: ["AMANAH", "AMAN", "HAMA", "NAMA"], d: ["Tanggung jawab mulia yang diemban dengan ketulusan dan kejujuran.", "Bebas dari bahaya, gangguan, dan ketakutan; tenteram sentosa.", "Organisme pengganggu tanaman budi daya pertanian dan kebun.", "Panggilan atau sebutan resmi pengenal diri setiap insan manusia."], b: ["MANA", "HANA"] },
        { r: "WAWASAN", w: ["WAWASAN", "AWAS", "SAWA", "SAWAN"], d: ["Cakrawala cara pandang luas menyeluruh mengenai nusantara.", "Waspada dan hati-hati memperhatikan kemungkinan ancaman bahaya.", "Ular sanca pemangsa tikus sawah penjaga keseimbangan ladang.", "Gejala kejang demam pada anak atau gangguan saraf mendadak."], b: ["ASAN", "NAWA", "SANA"] },
        { r: "BHINNEKA", w: ["BHINNEKA", "KINA", "NIKAH", "HINA"], d: ["Keberagaman suku, ras, dan budaya dalam satu ikatan persatuan utuh.", "Pohon tropis penghasil kulit kina obat herbal malaria dunia.", "Ikatan suci janji pernikahan membentuk mahligai rumah tangga.", "Rendah kedudukan martabatnya atau tidak bernilai di mata orang."], b: ["BANI", "NABI", "EKA", "BEK"] },
        { r: "CENDRAWASIH", w: ["CENDRAWASIH", "CENDRA", "WARIS", "RAWA"], d: ["Burung surga elok nan langka lambang keelokan tanah Papua.", "Bulan purnama bersinar terang benderang menerangi malam.", "Penerus harta pusaka atau pelestari amanah para leluhur.", "Genangan air dangkal berlumpur ditumbuhi semak gelagah."], b: ["RAWI", "DARA", "ARIS", "ASIR"] },
        { r: "KOMODITAS", w: ["KOMODITAS", "KOTA", "MODA", "KOMA"], d: ["Barang dagangan utama bernilai ekonomi tinggi ekspor negara.", "Pusat permukiman modern dengan fasilitas sarana publik lengkap.", "Bentuk atau ragam jenis sarana angkutan transportasi publik.", "Tanda baca pemisah bagian kalimat atau keadaan tidur lelap medis."], b: ["SITA", "SIAM", "MASI", "MOSI"] },
        { r: "ANGKLUNG", w: ["ANGKLUNG", "KULAN", "ALUN", "ULANG"], d: ["Alat musik bambu melodis warisan luhur budaya masyarakat Sunda.", "Pohon hutan penghasil kayu keras berkualitas baik.", "Gelombang ombak laut yang bergulung landai di perairan pantai.", "Mengerjakan kembali dari awal agar mendapatkan hasil sempurna."], b: ["ALUNG", "GULA", "GAUL", "LUANG"] },
        { r: "GAMELAN", w: ["GAMELAN", "LEMAN", "MEGA", "AGAM"], d: ["Alunan musik orkestra tradisional penuh filosofi dan kedamaian.", "Kain putih halus pembungkus peti atau bahan pakaian istana.", "Awan berarak tebal di langit pelindung bumi dari terik.", "Berbadan besar tegap gagah perkasa menatap masa depan."], b: ["MELA", "ALAM", "GAMA"] },
        { r: "WAYANG", w: ["WAYANG", "AWANG", "NYAWA", "WANG"], d: ["Seni tradisi adiluhung sarat wejangan pitutur kearifan hidup.", "Angkasa luas membentang tinggi di atas permukaan bumi.", "Napas kehidupan roh penghidup jasad seluruh makhluk hidup.", "Uang tunai alat tukar transaksi resmi yang sah dalam perniagaan."], b: ["ANYA", "AWAN"] },
        { r: "KERIS", w: ["KERIS", "RESI", "SERI", "KERI"], d: ["Tosan aji senjata pusaka warisan peradaban leluhur nusantara.", "Orang suci pertapa bijaksana penjaga kemurnian ajaran kebajikan.", "Pancaran cahaya kemilau atau pertandingan berkesinambungan.", "Rasa geli menggeitik saat disentuh lembut di telapak kaki."], b: ["ERIK", "SIKER"] },
        { r: "BATIK", w: ["BATIK", "BAKTI", "KITA", "IKAT"], d: ["Kain motif adiluhung mahakarya warisan budaya kemanusiaan dunia.", "Tanda setia hormat mengabdi pada orang tua dan nusa bangsa.", "Kata ganti penunjuk kebersamaan pembicara dan kawan bicara.", "Tali pengencang gabungan benda agar tersusun rapi dan kuat."], b: ["TIBA", "BITA", "ABIT"] },
        { r: "MERDEKA", w: ["MERDEKA", "KADER", "MEKAR", "REKAM"], d: ["Kedaulatan sejati bebas dari segala belenggu penjajahan bumi.", "Calon penerus perjuangan yang dipersiapkan menjadi pemimpin.", "Merekah membukanya kelopak bunga menebar keharuman wangi.", "Mengabadikan suara atau gambar ke dalam pita digital abadi."], b: ["DAME", "KARE", "REMA"] },
        { r: "KERAJAAN", w: ["KERAJAAN", "AJAR", "RAJA", "AKAR"], d: ["Bentuk pemerintahan berdaulat dipimpin oleh seorang raja arif.", "Petunjuk yang diberikan kepada orang supaya diketahui atau dituruti.", "Penguasa tertinggi suatu kerajaan yang memimpin rakyatnya.", "Bagian tumbuhan penyerap unsur hara di dalam tanah bumi."], b: ["AREA", "KERA", "ARAK"] },
        { r: "KELUARGA", w: ["KELUARGA", "KELUAR", "GELAR", "RAGA"], d: ["Unit sosial terkecil terdiri dari ayah, ibu, dan anak-anak.", "Bergerak berpindah dari sebelah dalam ke sebelah luar bilik.", "Sebutan kehormatan atau tingkat kesarjanaan atas ilmu.", "Badan wadah jasmani wadah bersemayamnya jiwa dan sukma."], b: ["GULA", "ULAR", "LAGA", "AGAR", "KERA", "GAUL"] },
        { r: "SAHABAT", w: ["SAHABAT", "BASAH", "TABAH", "SABAT"], d: ["Kawan karib sejati yang setia mendampingi dalam suka maupun duka.", "Mengandung air atau terkena cairan hingga tidak kering lagi.", "Kuat bertahan hati dalam menghadapi cobaan kesulitan hidup.", "Hari peribadatan dan istirahat suci untuk menenangkan jiwa."], b: ["SAAT", "BATA", "BASA"] },
        { r: "PERJUANGAN", w: ["PERJUANGAN", "JUANG", "PAGAR", "RAGU"], d: ["Ikhtiar pengorbanan gigih sekuat tenaga mencapai cita-cita mulia.", "Berjuang pantang menyerah demi kemuliaan masa depan bangsa.", "Dinding kayu atau bambu pembatas pekarangan rumah hunian.", "Perasaan bimbang atau sangsi yang belum mantap memutuskan pilihan."], b: ["JANGUR", "JARU", "PUNJA"] },
        { r: "KEBUDAYAAN", w: ["KEBUDAYAAN", "BADAN", "KUDA", "BEKU"], d: ["Keseluruhan cipta, rasa, dan karsa hasil akal budi manusia.", "Seluruh jasad raga manusia dari ujung kepala hingga kaki.", "Hewan berkuku satu tangguh berlari kencang penarik kereta.", "Berubah cair menjadi padat karena kedinginan atau terdiam."], b: ["BUDAK", "DAYA", "DUKA", "BEDA"] },
        { r: "PAHLAWAN", w: ["PAHLAWAN", "LAWAN", "AWAL", "PALA"], d: ["Sosok pejuang pemberani rela berkorban membela kebenaran bangsa.", "Musuh tandingan dalam pertandingan atau pihak yang berseberangan.", "Permulaan mula pertama suatu rentang masa atau peristiwa.", "Buah rempah wangi bernilai tinggi khas kepulauan Maluku."], b: ["WALA", "LAWA", "PAHA", "ALWA"] },
        { r: "PERSATUAN", w: ["PERSATUAN", "PANTAS", "PUTRA", "PUTAR"], d: ["Ikatan gabungan erat berbagai elemen menjadi satu kesatuan kokoh.", "Patut, layak, atau berpadanan serasi dengan keadaannya.", "Anak lelaki generasi penerus amanah kebanggaan orang tua.", "Menggerakkan poros berputar mengelilingi sumbu poros roda."], b: ["SATU", "RUSA", "PAUT", "TARS"] },
        { r: "KEADILAN", w: ["KEADILAN", "KEDAI", "IKLAN", "ADIL"], d: ["Perlakuan jujur seimbang tidak berat sebelah sesuai hak hukum.", "Bangunan tempat berjualan barang kebutuhan sehari-hari warga.", "Pemberitahuan kepada khalayak mengenai barang atau jasa.", "Sikap jujur tidak memihak berlandaskan kebenaran sejati."], b: ["DANA", "KALI", "NAIK", "LADA"] },
        { r: "KEMAKMURAN", w: ["KEMAKMURAN", "KUMAR", "MARAK", "RAMUN"], d: ["Keadaan serba berkecukupan sejahtera lahiriah dan batiniah warga.", "Bunga teratai mekar semerbak wangi di kolam pertamanan.", "Berseri semarak terang benderang meriah dipandang mata.", "Ramu-ramuan dedaunan herbal obat penyembuh tradisional."], b: ["MAKMUR", "KURMA", "KAMAR", "ARAK"] },
        { r: "KEDAULATAN", w: ["KEDAULATAN", "DATUK", "KADAL", "DAULAT"], d: ["Kekuasaan tertinggi penuh yang sah atas suatu negeri merdeka.", "Gelar kehormatan adat pemimpin kaum tertua di Minangkabau.", "Hewan melata bersisik pemangsa serangga di pepohonan kebun.", "Kekuasaan tertinggi yang berdaulat atas seluruh tumpah darah."], b: ["LAUT", "LADA", "ALAT", "TULAK"] },
        { r: "PERTIWI", w: ["PERTIWI", "PETIR", "TEPI", "TRIP"], d: ["Ibu pertiwi tanah tumpah darah tempat berpijak anak bangsa.", "Kilatan listrik kilat bergemuruh dahsyat di angkasa badai.", "Sisi pinggir batas terluar suatu wilayah atau daratan pantai.", "Perjalanan singgah menjelajahi sudut keindahan nusantara."], b: ["PERI", "PIRIT"] },
        { r: "PRASETYA", w: ["PRASETYA", "PESTA", "SERAT", "RASA"], d: ["Janji setia teguh yang diikrarkan dengan kebulatan tekad.", "Perayaan sukacita bersama meriah memperingati momen penting.", "Jaringan sel memanjang pada tumbuhan atau bahan tekstil tenun.", "Tanggapan indra pengecap lidah terhadap kelezatan makanan."], b: ["SERAP", "PRAYA", "SATE", "TARA"] },
        { r: "MAHKOTA", w: ["MAHKOTA", "MAKA", "HAKAM", "TAMAK"], d: ["Hiasan kepala bertatah ratna mutu manikam lambang kekuasaan raja.", "Kata penghubung penanda akibat kesimpulan penalaran logis.", "Wasit penengah adil bijaksana pemutus sengketa perselisihan.", "Sifat rakus berlebihan selalu merasa kurang atas harta benda."], b: ["TOMA", "KAMA", "HAMA"] },
        { r: "GELORA", w: ["GELORA", "LEGA", "RELA", "REOG"], d: ["Gejolak ombak besar membahana atau semangat juang berkobar.", "Merasa tenteram lapang dada terlepas dari rasa cemas gelisah.", "Ikhlas memberikan sesuatu tanpa pamrih mengharap imbalan.", "Seni tari topeng singa barong megah kebanggaan Ponorogo."], b: ["GORE", "ROGA", "ELOR"] },
        { r: "CEMERLANG", w: ["CEMERLANG", "CERMA", "LEMAR", "GEMAR"], d: ["Bercahaya kemilau sangat terang atau berpikiran cerdas brilian.", "Tanda titik koma pemisah naskah aksara kuno nusantara.", "Minyak wangi olesan dupa pengharum ruangan serambi keraton.", "Suka sekali atau menaruh minat besar melakukan kebajikan."], b: ["MERANG", "LEMA", "MEGA", "ALEN"] },
        { r: "JELAJAH", w: ["JELAJAH", "JAJA", "LAJA", "JELA"], d: ["Bepergian ke berbagai pelosok mencari wawasan pengalaman baru.", "Menawarkan dagangan keliling kampung dengan ramah bersahaja.", "Bumbu dapur lengkuas penyedap alami kuah masakan gurih.", "Menjulur panjang berkibar tertiup angin sepoi di halaman."], b: ["JALA", "LEJA", "HAJA"] },
        { r: "SEJAHTERA", w: ["SEJAHTERA", "SEHAT", "JERA", "HARTA"], d: ["Aman sentosa makmur hidup rukun damai lahir dan batin.", "Kondisi badan jasmani bugar prima bebas dari kuman penyakit.", "Kapok tidak mau mengulangi kembali kesalahan di masa lalu.", "Kekayaan materi berharga hasil jerih payah perniagaan jujur."], b: ["JAHAT", "SETRA", "TERAS", "RESAH"] },
        { r: "SEMANGAT", w: ["SEMANGAT", "SANGAT", "MATANG", "SEMATA"], d: ["Daya dorong batin yang menggelora untuk meraih cita-cita luhur.", "Tingkatan intensitas yang teramat lebih atau sungguh-sungguh.", "Sudah tua dan siap dipetik, atau masak dan mantap perhitungannya.", "Hanya satu-satunya, terkhusus, atau tiada lain melainkan itu."], b: ["GATAS", "TANGAS", "SENAT", "MANGSA"] },
        { r: "RANCAK", w: ["RANCAK", "ACAR", "ARAK", "CAKAR"], d: ["Elok tampan memesona atau irama musik rancak bersemangat.", "Acar sayuran mentimun wortel cuka segar pelengkap santapan.", "Berjalan beriringan bersama teratur dalam barisan upacara.", "Kuku runcing tajam jemari unggas atau harimau pemangsa."], b: ["KACA", "ANCA", "ARKA"] },
        { r: "PINTAR", w: ["PINTAR", "TAPIR", "PATI", "RAPI"], d: ["Cepat menangkap pelajaran dan tanggap menyelesaikan persoalan.", "Mamalia herbivora unik bercorak hitam putih khas rimba.", "Inti pati sari pati tepung singkong bergizi pemadat kuah.", "Tersusun tertib bersih elok teratur sedap dipandang mata."], b: ["TANI", "PARI", "TARI", "IRAT"] },
        { r: "SEJATI", w: ["SEJATI", "JATI", "SITA", "SATE"], d: ["Tulus murni sebenarnya tiada kepalsuan atau kepura-puraan.", "Pohon kayu keras bermutu tinggi lambang keteguhan pendirian.", "Mengambil alih barang bukti secara resmi demi penegakan hukum.", "Daging tusuk bakar berbumbu kacang gurih kebanggaan nusantara."], b: ["TIJA", "TASI", "ETIS"] },
        { r: "KASIH", w: ["KASIH", "KISAH", "HAKIS", "KHAS"], d: ["Perasaan sayang tulus penuh perhatian dan kelembutan jiwa.", "Tutur cerita riwayat perjalanan hidup para tokoh teladan.", "Mengikis sedikit demi sedikit lapisan tebal agar tipis rapi.", "Ciri khusus istimewa yang membedakan dari yang lainnya."], b: ["ISAH", "SAKI", "KASI"] },
        { r: "BATU", w: ["BATU", "BUAT", "BAUT", "BUTA"], d: ["Benda padat keras bentukan mineral alam penyusun kerak bumi.", "Mengerjakan atau menghasilkan suatu karya nyata bermanfaat.", "Batang logam berulir pengikat sambungan konstruksi bangunan.", "Tidak dapat melihat atau gelap gulita pandangan matanya."], b: ["TUBA", "ABUT", "TABU"] },
        { r: "MAKAN", w: ["MAKAN", "MAKNA", "KAMA", "MANA"], d: ["Memasukkan makanan ke dalam mulut guna memperoleh energi hidup.", "Maksud atau arti tersirat di balik untaian bait puisi bijak.", "Dewa asmara pembawa benih cinta kasih sayang di semesta.", "Kata tanya penunjuk lokasi keberadaan atau asal tujuan arah."], b: ["KANA", "ANAK", "AMAK"] },
        { r: "PASAR", w: ["PASAR", "PARAS", "SAPAR", "ASAP"], d: ["Tempat bertemunya penjual dan pembeli melakukan transaksi dagang.", "Rupa wajah keelokan roman muka elok menawan hati penatap.", "Bulan kedua dalam kalender Hijriah penuh berkah kebaikan.", "Gumpalan gas kelabu yang membubung dari hasil pembakaran."], b: ["SAPA", "APAR", "ASRA"] },
        { r: "PINTU", w: ["PINTU", "TIPU", "PUNTI", "UNIT"], d: ["Papan penutup jalan masuk keluar ruangan tempat berlalu-lalang.", "Perbuatan muslihat licik mengelabui orang lain demi untung.", "Pisang kecil manis beraroma harum santapan burung rimba.", "Bagian satuan terkecil penyusun suatu organisasi kesatuan."], b: ["TIUP", "PINU", "PUNI"] },
        { r: "TANAH", w: ["TANAH", "TAHAN", "ANTA", "NATA"], d: ["Lapisan permukaan bumi tempat bertumbuhnya aneka tetumbuhan.", "Kuat bertahan menanggung beban berat atau cobaan kesusahan.", "Jauh tak terhingga jaraknya di ujung horizon membentang.", "Raja penguasa pelindung rakyat atau sari kelapa kenyal."], b: ["TAHA", "HATA"] },
        { r: "RUMAH", w: ["RUMAH", "HARUM", "MURAH", "RUAM"], d: ["Tempat tinggal bernaung keluarga berkumpul penuh kedamaian.", "Aroma wangi semerbak melati menyegarkan udara pekarangan.", "Harga terjangkau ramah di kantong atau suka memberi maaf.", "Bintik kemerahan halus pada kulit akibat biang keringat."], b: ["MAUR", "UMAR", "HAMU"] },
        { r: "SURGA", w: ["SURGA", "ARUS", "RUSA", "SAGU"], d: ["Alam keabadian penuh kebahagiaan anugerah Sang Maha Pengasih.", "Aliran air sungai atau listrik yang mengalir terus menerus.", "Satwa berkaki empat bertanduk indah penghuni belantara rimba.", "Pati tepung pohon rumbia bahan makanan pokok bergizi tinggi."], b: ["AGUS", "GAUR", "GURA"] },
        { r: "KAPAL", w: ["KAPAL", "PALAK", "PAKAL", "LAPAK"], d: ["Kendaraan pengangkut besar pengarung lautan samudera luas.", "Merasa kesal gusar mendongkol di hati karena ketidakadilan.", "Mendempul celah papan perahu kayu agar kedap tidak bocor.", "Tempat beralas terpal di pasar untuk menggelar dagangan."], b: ["PALA", "ALAP", "KAPA"] },
        { r: "PEDOMAN", w: ["PEDOMAN", "DEPAN", "MEDAN", "NODA"], d: ["Panduan haluan petunjuk arah menentukan langkah kebajikan.", "Bagian muka terdepan penunjuk arah barisan pelopor jalan.", "Lapangan luas, arena perjuangan, atau daerah pengaruh gaya fisik.", "Bintik kotoran atau cacat cela yang mencemari kebersihan."], b: ["PENA", "MODE", "DENA"] },
        { r: "BUNGA", w: ["BUNGA", "UBAN", "GUNA", "UANG"], d: ["Bagian tanaman elok berwarna-warni menebar keharuman asri.", "Rambut memutih tanda kematangan usia sarat kearifan hidup.", "Manfaat faedah kebajikan yang dirasakan sesama insan.", "Alat tukar sah yang digunakan masyarakat untuk transaksi ekonomi."], b: ["BUNG", "BAUN"] },
        { r: "KEHIDUPAN", w: ["KEHIDUPAN", "HIDUP", "PANDU", "PADU"], d: ["Perjalanan panjang meniti takdir amal kebajikan di muka bumi.", "Masih bernapas bergerak dan beraktivitas menjalani takdir.", "Petunjuk jalan penunjuk arah pembimbing keselamatan kafilah.", "Bersatu erat, kompak, dan kokoh menjadi satu kesatuan utuh."], b: ["UPAH", "KUDA", "DUPA"] },
        { r: "KERTAS", w: ["KERTAS", "KERAS", "RETAK", "SERTA"], d: ["Lembaran tipis berbahan serat selulosa untuk menulis dan mencetak.", "Padat kuat tidak mudah berubah bentuk, atau bersuara lantang tegas.", "Garis belahan halus pada permukaan benda yang hampir pecah.", "Ikut bersama-sama menyertai atau langsung berbarengan."], b: ["TERA", "ARET", "KERA"] },
        { r: "KOTAK", w: ["KOTAK", "OTAK", "KOAK", "KAOK"], d: ["Wadah peti bersegi empat tempat menyimpan barang berharga.", "Pusat saraf berpikir dan kendali seluruh gerak tubuh insan.", "Suara serak burung gagak berseru melintasi pepohonan rimba.", "Pekikan seruan lantang memanggil kawan di seberang sungai."], b: ["KOK", "KATO", "TAKO"] },
        { r: "DEDIKASI", w: ["DEDIKASI", "DESA", "AKSI", "ADIK"], d: ["Pengabdian segenap jiwa raga demi kemajuan nusa dan bangsa.", "Wilayah permukiman asri di luar kota yang guyub dan rukun.", "Gerakan nyata langkah perbuatan menuntaskan tugas mulia.", "Saudara kandung yang lebih muda penerus kebanggaan keluarga."], b: ["DASI", "KADI", "SEDI"] },
        { r: "BENDUNGAN", w: ["BENDUNGAN", "BENDUNG", "DENGAN", "BANGUN"], d: ["Tanggul raksasa penahan aliran air sungai penyedia irigasi.", "Menahan rintangan hambatan agar tidak meluap merusak sawah.", "Kata penghubung penjelas kebersamaan atau sarana alat kerja.", "Bangkit dari tidur lelap menyongsong fajar hari yang cerah."], b: ["BENANG", "DENGU"] },
        { r: "LAUTAN", w: ["LAUTAN", "TALUN", "ALAT", "ULAT"], d: ["Hamparan samudera air asin luas pemersatu ribuan pulau pertiwi.", "Gema alunan nada bersahut-sahutan di celah tebing bukit.", "Perkakas sarana pendukung mempermudah pelaksanaan karya.", "Larva serangga pemakan dedaunan calon kepompong kupu-kupu."], b: ["ALUN", "TUNA", "TUAL", "LATA"] },
        { r: "SUNGAI", w: ["SUNGAI", "USANG", "SIANG", "SAING"], d: ["Aliran air tawar alami yang mengalir deras bermuara ke laut.", "Sudah lama berlalu atau lapuk dimakan usia zaman lampau.", "Rentang waktu terang benderang disinari cahaya sang surya.", "Berlomba menampilkan kepiawaian terbaik secara sportif jujur."], b: ["GUIS", "SANI", "NGAI"] },
        { r: "PULAU", w: ["PULAU", "PULA", "LUAP", "PUAL"], d: ["Daratan yang sekeliling tepiannya dibatasi lautan samudera.", "Kata penambah penegas arti kembali atau sama halnya dengan.", "Melimpah ruah air mendidih mengalir keluar dari tepi bejana.", "Kain sutra tipis berkilau lembut pembungkus cenderamata indah."], b: ["LUPA", "ALUP", "PALU"] },
        { r: "LEMBAH", w: ["LEMBAH", "BELAH", "LEBAH", "LEMAH"], d: ["Dataran rendah subur yang terhampar di antara dua lereng bukit.", "Terbagi menjadi dua bagian sama rata sepanjang garis poros.", "Serangga madu penghasil cairan manis penyembuh aneka ragam.", "Lembut budi pekerti atau tidak bertenaga fisik karena lelah."], b: ["MALE", "BELA", "MEBA"] },
        { r: "DANAU", w: ["DANAU", "DANA", "DAUN", "ADUN"], d: ["Genangan air tawar luas di daratan dikelilingi pegunungan.", "Uang persediaan bekal membiayai kegiatan sosial kemanusiaan.", "Bagian tumbuhan pipih hijau penyerap cahaya fotosintesis.", "Molek elok berhias rapi memesona pandangan mata khalayak."], b: ["ANAU", "DUNA", "NADA"] },
        { r: "HUTAN", w: ["HUTAN", "TAHUN", "TUHAN", "UTAN"], d: ["Kawasan rimba lebat pepohonan paru-paru penghasil oksigen bumi.", "Kurun waktu dua belas bulan penanda pertambahan usia insan.", "Zat Maha Pencipta semesta alam penguasa tunggal jagat raya.", "Tumbuhan liar penutup tanah pencegah erosi di lereng curam."], b: ["TUHA", "TUNA", "ANUT"] },
        { r: "PESONA", w: ["PESONA", "PESAN", "SOPAN", "PASEO"], d: ["Daya tarik memikat yang mengagumkan dan memukau pandangan.", "Amanat nasihat atau petunjuk yang disampaikan kepada sesama.", "Adab budi pekerti luhur santun dalam bertutur dan bersikap.", "Jalan santai bertamasya menikmati pemandangan sore yang indah."], b: ["PENA", "PANE", "SANE"] },
        { r: "PASIR", w: ["PASIR", "ARSIP", "SIAP", "PARI"], d: ["Butiran halus pecahan batuan silika penghias garis pesisir.", "Kumpulan dokumen bersejarah penting yang disimpan rapi lestari.", "Sudah rampung sedia menghadapi segala kemungkinan yang ada.", "Ikan laut bertubuh pipih lebar bersayap penjelajah karang."], b: ["ISRA", "RAPI", "PISA"] },
        { r: "GELOMBANG", w: ["GELOMBANG", "LOMBA", "BOLA", "LOGAM"], d: ["Alunan undukan air laut yang bergulung memecah di pantai.", "Ajang adu ketangkasan kepiawaian meraih prestasi puncak.", "Benda bulat karet pemersatu aneka cabang olahraga favorit.", "Unsur mineral padat keras penghantar listrik berkualitas."], b: ["BOGA", "MOLA", "BALO"] },
        { r: "KARANG", w: ["KARANG", "RANGKA", "ANGKA", "ARANG"], d: ["Ekosistem bentukan batuan kapur rumah ribuan biota bahari.", "Susunan tulang penegak tubuh atau kerangka cetak biru karya.", "Lambang bilangan matematis penunjuk kuantitas besaran nilai.", "Kayu terbakar hangus penyimpan kalori bahan pembakar sate."], b: ["AKAR", "KARA", "RAGA"] },
        { r: "PADANG", w: ["PADANG", "GANDA", "PADA", "DANG"], d: ["Hamparan tanah lapang rumput hijau luas tak berpenghalang.", "Kelipatan dua kali lipat banyaknya dari jumlah semula.", "Kata depan penunjuk posisi waktu atau tempat terjadinya hal.", "Gelar kehormatan wanita bangsawan pengelola istana raja."], b: ["ADAP", "PAGA", "NAPA"] },
        { r: "KASTIL", w: ["KASTIL", "SIKAT", "KILAS", "TAKSI"], d: ["Istana atau benteng megah berdinding batu kokoh zaman dahulu.", "Alat pembersih berbulu halus atau tindakan cepat penuh ketangkasan.", "Cahaya pantulan sekilas atau tinjauan singkat peristiwa lampau.", "Kendaraan angkutan umum penumpang bertarif argo resmi kota."], b: ["KALI", "ASLI", "SAKI"] },
        { r: "MATAHARI", w: ["MATAHARI", "HARI", "TIRAM", "TAMA"], d: ["Bintang induk tata surya pemancar energi sumber hidup bumi.", "Rentang waktu dua puluh empat jam dari terbit hingga terbit.", "Kerang laut dwicangkang mutiara berkilau bernilai tinggi.", "Sifat tamak serakah yang harus dijauhi setiap insan budiman."], b: ["MATA", "HARTA", "ARIT", "RAMI"] },
        { r: "REMBULAN", w: ["REMBULAN", "BULAN", "LEBUR", "LUMER"], d: ["Satelit alami bumi penerang gulita malam dengan cahaya sejuk.", "Benda langit bercahaya perak pengatur pasang surut air laut.", "Mencair menyatu karena panas tinggi atau hancur luluh rasa.", "Meleleh mencair lembut memanjakan lidah saat dicicipi."], b: ["BULA", "REBA", "MURA"] },
        { r: "CAKRAWALA", w: ["CAKRAWALA", "CAKRA", "KAWAL", "LAKAR"], d: ["Garis lengkung batas pandang antara langit dan permukaan bumi.", "Senjata pusaka bundar berigi lambang ketegasan membasmi angkara.", "Menjaga, melindungi, dan mendampingi demi keselamatan bersama.", "Rancangan dasar pola motif atau perahu kayu tradisional."], b: ["KALA", "LARA", "LAWA", "AWAL"] },
        { r: "KABUT", w: ["KABUT", "BATUK", "BUKA", "TUBA"], d: ["Uap air pekat yang melayang rendah menyelimuti hawa sejuk bukit.", "Reaksi alami saluran napas mengeluarkan benda asing di tenggorokan.", "Membuka pintu gerbang atau memulai lembaran kegiatan baru.", "Tumbuhan berakar beracun penangkap ikan sungai di pedalaman."], b: ["BUTA", "ABUT", "TABU"] },
        { r: "PELITA", w: ["PELITA", "TALI", "PITA", "LIPAT"], d: ["Lampu penerang minyak bersumbu penunjuk arah dalam gulita.", "Pilinan serat panjang pengikat muatan agar kokoh bersatu.", "Jalur kain panjang tipis penghias kado atau pengikat rambut.", "Menggandakan bidang kain atau kertas menjadi lebih ringkas."], b: ["TIPE", "PETI", "PILA"] },
        { r: "TEROPONG", w: ["TEROPONG", "POTONG", "TERONG", "PERON"], d: ["Alat optik berlensa untuk melihat benda jauh agar tampak dekat jelas.", "Memisahkan benda menjadi bagian kecil dengan pisau atau gunting.", "Tanaman sayuran berbuah ungu atau hijau lezat bahan masakan.", "Pelataran tempat penumpang naik turun kereta api di stasiun."], b: ["OPOR", "ORONG", "PORO"] },
        { r: "PENDAPAT", w: ["PENDAPAT", "PADAT", "DAPAT", "ENDAP"], d: ["Gagasan buah pikiran yang diutarakan dalam musyawarah mufakat.", "Benda pejal tidak berongga atau jadwal acara yang terisi penuh.", "Memperoleh hasil atas usaha gigih ikhtiar yang diperjuangkan.", "Butiran halus yang mengendap tenang di dasar cairan bening."], b: ["TAPA", "DATE"] },
        { r: "PERMATA", w: ["PERMATA", "RATA", "TAPA", "TEMPA"], d: ["Batu mulia berkilau mutu manikam penghias mahkota keagungan.", "Datar tanpa tonjolan atau terbagi merata tanpa ada ketimpangan.", "Menahan hawa nafsu keduniawian demi ketajaman mata batin.", "Menempa besi membaja atau membina mental agar tangguh perkasa."], b: ["TAME", "MARET", "ATAP"] },
        { r: "PERAK", w: ["PERAK", "KERA", "REKA", "PEKA"], d: ["Logam mulia putih berkilau tahan karat bahan perhiasan indah.", "Primata cerdas lincah penghuni pepohonan hutan tropis asri.", "Rancangan kreasi cipta akal budi memperindah karya sastra.", "Mudah merasa dan tanggap cepat terhadap perubahan keadaan sekitar."], b: ["APEK", "KARE", "PARK"] },
        { r: "TEMBAGA", w: ["TEMBAGA", "TEBA", "BEGA", "GEMA"], d: ["Logam merah kemerahan penghantar panas dan listrik terbaik.", "Menyirami ladang tanaman sayuran agar tumbuh subur hijau.", "Berputar-putar mengitari mangsa sebelum menyambar cekatan.", "Pantulan bunyi suara yang terdengar bergaung di lembah atau gua."], b: ["BAGAT", "GAMET", "MATE"] },
        { r: "SEIMBANG", w: ["SEIMBANG", "BANG", "IMAN", "BISA"], d: ["Sama beratnya atau harmonis serasi tiada timpang sebelah.", "Panggilan akrab santun kepada kakak lelaki yang dituakan.", "Keyakinan teguh di dalam lubuk sanubari kepada Sang Pencipta.", "Mampu menyelesaikan tantangan atau bisa racun pelindung ular."], b: ["BINA", "SINA", "ISMA"] },
        { r: "KEJAYAAN", w: ["KEJAYAAN", "JAYA", "AYAK", "ENAK"], d: ["Keadaan gemilang mencapai puncak kemasyhuran dan kemuliaan.", "Mencapai kemenangan besar dan keberhasilan yang membanggakan.", "Menyaring butiran tepung atau beras agar bersih dan halus.", "Sedap lezat terasa di lidah, atau nyaman tenteram di hati."], b: ["AJAK", "AKAN", "AYAN", "EKA"] },
        { r: "BUDAYA", w: ["BUDAYA", "DAYA", "BAYU", "DAUB"], d: ["Akal budi luhur tradisi warisan peradaban nenek moyang bangsa.", "Kekuatan tenaga kemampuan menggerakkan perubahan kebajikan.", "Hembusan angin sejuk pembawa kedamaian di perbukitan hijau.", "Melumuri warna dasar kain batik sebelum digambari canting."], b: ["ABAU", "BUDA"] },
        { r: "BATUAN", w: ["BATUAN", "BANTU", "BATA", "TUNA"], d: ["Agregat mineral padat pembentuk lapisan kerak bumi nusantara.", "Menolong meringankan beban sesama insan yang tertimpa musibah.", "Balok tanah liat bakar merah kokoh penyusun dinding hunian.", "Ikan laut perenang tangguh berprotein tinggi kaya manfaat."], b: ["BATU", "BUAT", "TUA", "BAUN"] },
        { r: "TANAMAN", w: ["TANAMAN", "TAMAN", "AMAT", "ATMA"], d: ["Flora aneka ragam pembawa kesejukan penghias pekarangan hijau.", "Kawasan hijau asri tempat rekreasi bunga aneka corak wangi.", "Sangat berlebih intensitasnya atau memperhatikan dengan seksama.", "Jiwa, sukma, atau roh halus penghidup setiap raga insan ciptaan."], b: ["MANTA", "ANAM", "TAMA"] },
        { r: "WAHANA", w: ["WAHANA", "HAWA", "NAWA", "AWAN"], d: ["Sarana prasarana media pengantar meraih kesuksesan bersama.", "Kondisi udara sejuk menyegarkan atau nama ibunda umat manusia.", "Sembilan butir intisari kebajikan pegangan hidup luhur.", "Gumpalan uap air putih melayang menghias birunya langit."], b: ["ANAH", "WANA", "HANA"] },
        { r: "UNGGAS", w: ["UNGGAS", "GAUN", "GANG", "SANG"], d: ["Kelompok satwa bersayap bertelur pelengkap keragaman fauna nusantara.", "Baju wanita terusan panjang anggun memesona pemikat perhatian tamu.", "Jalan sempit di antara deretan rumah pemukiman warga kota.", "Kata sandang penghormatan sebelum menyebut tokoh atau benda mulia."], b: ["SUAN", "GAS", "GUNA"] },
        { r: "KELAUTAN", w: ["KELAUTAN", "KELAT", "LAUT", "UTAK"], d: ["Bidang maritim luas penggerak kedaulatan ekonomi pesisir bangsa.", "Rasa sepat kesat di lidah saat mengecap buah salak mentah.", "Hamparan air asin biru luas rumah jutaan biota makhluk hayati.", "Memutar otak berpikir jernih mencari solusi masalah rumit."], b: ["TULAK", "ALAT", "ULAT"] },
        { r: "MARITIM", w: ["MARITIM", "ARTI", "MARI", "TARI"], d: ["Kejayaan bahari nusantara sebagai poros maritim dunia agung.", "Makna mendalam yang terkandung di balik kata bijak mutiara.", "Kata seruan ajakan bersatu padu melangkah bersama maju.", "Gerak ritmis indah tubuh menyelaraskan alunan gending gamelan."], b: ["MIRA", "MITA", "TAMI"] },
        { r: "AMALAN", w: ["AMALAN", "ALAM", "LAMA", "AMAL"], d: ["Perbuatan kebajikan tulus sebagai bekal abadi menghadap Tuhan.", "Kelestarian lingkungan alam raya anugerah terindah Sang Pencipta.", "Kurun waktu panjang yang telah dilalui semenjak masa silam.", "Kedermawanan bersedekah membantu kaum dhuafa fakir miskin."], b: ["NAMA", "MALA", "LANA"] },
        { r: "LESTARI", w: ["LESTARI", "RELASI", "STERIL", "RETAS"], d: ["Menjaga kelestarian lingkungan hidup demi warisan anak cucu.", "Jejaring pertemanan kemitraan saling mendukung meraih sukses.", "Bersih bebas dari kuman penyakit atau steril dari pengaruh buruk.", "Membuka meretas jalan baru di tengah belantara ketidaktahuan."], b: ["TALI", "SARI", "LIAT"] },
        { r: "DIRGANTARA", w: ["DIRGANTARA", "RADAR", "GARDA", "TARA"], d: ["Ruang angkasa luas membentang di atas wilayah kedaulatan pertiwi.", "Sistem gelombang elektromagnetik pendeteksi posisi wahana.", "Garda benteng terdepan pengawal kedaulatan dan kehormatan tanah air.", "Bandingan sepadan yang setara atau potongan bobot timbangan."], b: ["NAGA", "RATA", "GARA", "ARAN"] },
        { r: "KENCANA", w: ["KENCANA", "ANEKA", "KANAN", "ANAK"], d: ["Emas murni berkilau mutu manikam lambang kemegahan takhta keraton.", "Beragam corak warna-warni yang berbeda namun tetap serasi rukun.", "Arah sisi kebalikan dari kiri penunjuk keteguhan dan kehormatan.", "Keturunan generasi penerus yang tumbuh penuh kasih sayang keluarga."], b: ["ACAN", "KENA", "NANA"] }
    ];

    const EN_MASTER_LEVELS = [
        { r: "PLANET", w: ["PLANET", "PLANE", "PLANT", "PANEL"], d: ["A celestial body orbiting a star, massive enough to be rounded by gravity.", "A flat two-dimensional surface or a winged aircraft designed for flight.", "A living organism of the vegetable kingdom, typically growing in earth.", "A flat or curved component of a surface, or a distinct group of experts."], b: ["LATE", "LEAN", "NEAT", "TAPE", "PLEAT"] },
        { r: "GALAXY", w: ["GALAXY", "GALA", "ALGA", "AGAL"], d: ["A massive gravitationally bound system of stars, stellar remnants, and gas.", "A festive celebratory occasion or a lavish entertainment spectacle.", "A simple non-flowering aquatic plant of a large assemblage including seaweeds.", "A cord worn by Arab men to hold a traditional headcloth in place."], b: ["LAY", "GAL", "LAG", "GAY"] },
        { r: "NATURE", w: ["NATURE", "TUNER", "TRUE", "TEAR"], d: ["The physical world and living things collective, as not made by human beings.", "A person or electronic device that tunes musical instruments or frequencies.", "In accordance with fact or reality; genuine, authentic, and steadfastly loyal.", "A drop of clear saline liquid secreted by the lacrimal gland of the eye."], b: ["RATE", "NEAR", "TUNE", "RUNE"] },
        { r: "WISDOM", w: ["WISDOM", "SWIM", "DIMS", "MODS"], d: ["The quality of having experience, knowledge, and sound discerning judgement.", "To propel oneself through water using arms and legs in fluid motion.", "Becomes less bright or clear, fading gently in radiance or distinctness.", "Modifications made to a vehicle, hardware device, or computer program."], b: ["MID", "SOW", "MOW", "SOD"] },
        { r: "ENERGY", w: ["ENERGY", "GENRE", "GREEN", "GENE"], d: ["The strength and vitality required for sustained mental or physical activity.", "A category of artistic, musical, or literary composition characterized by style.", "The vibrant color of living grass or emerald leaves; fresh and thriving.", "A unit of heredity transferred from a parent to offspring in biology."], b: ["GREY", "EYRE", "EGER", "RYE"] },
        { r: "JOURNEY", w: ["JOURNEY", "ENJOY", "YOUR", "RUNE"], d: ["An act of traveling from one destination to another over substantial distance.", "To take delight or pleasure in an experience, companionship, or pursuit.", "Belonging to or associated with the person or people that the speaker addresses.", "A letter of an ancient Germanic alphabet believed to hold mystical meaning."], b: ["ONE", "NOR", "JOY", "JON"] },
        { r: "CRYSTAL", w: ["CRYSTAL", "CART", "CLAY", "SCAR"], d: ["A clear, transparent mineral or glass substance with symmetric geometry.", "A two-wheeled or four-wheeled vehicle pulled by draft animals or pushed by hand.", "A stiff, sticky fine-grained earth that can be moulded when wet and baked.", "A mark left on the skin or within tissue where a wound, burn, or sore healed."], b: ["STAR", "STAY", "CAST", "RAY", "ACT"] },
        { r: "HORIZON", w: ["HORIZON", "RHINO", "ZION", "IRON"], d: ["The distant line at which the earth's surface and the sky appear to meet.", "A large, heavily built plant-eating mammal with one or two horns on its snout.", "A religious or historical hilltop citadel symbolizing homeland and unity.", "A strong, hard magnetic silvery-gray metal used extensively in engineering."], b: ["HORN", "NOIR", "ION", "NOR"] },
        { r: "VIBRANT", w: ["VIBRANT", "TRAIN", "BRAIN", "RAIN"], d: ["Full of energy, enthusiasm, and vivid life; strikingly bright in color.", "A series of connected railway cars pulled by an engine along fixed tracks.", "An organ of soft nervous tissue contained in the skull of vertebrates.", "Condensed atmospheric moisture falling in drops from clouds upon the earth."], b: ["RANT", "BAIT", "BRAN", "TAIN"] },
        { r: "COURAGE", w: ["COURAGE", "ROUGE", "CARGO", "GRACE"], d: ["The mental or moral strength to venture, persevere, and withstand fear.", "A red cosmetic powder applied to the cheeks to give a healthy flush.", "Goods carried on a ship, aircraft, or motor vehicle across regions.", "Simple elegance or refinement of movement, demeanor, and goodwill."], b: ["RACE", "CORE", "CAGE", "GEAR", "CURE"] },
        { r: "QUANTUM", w: ["QUANTUM", "QUANT", "AUNT", "TUNA"], d: ["A discrete quantity of energy proportional in magnitude to radiation frequency.", "An economic quantity or financial parameter in mathematical modeling.", "The sister of one's father or mother, or the wife of one's uncle.", "A large predatory oceanic fish of warm seas, highly prized for nutrition."], b: ["MAN", "NUT", "MAT", "TAN"] },
        { r: "EXPLORE", w: ["EXPLORE", "POLE", "LORE", "ROPE"], d: ["To travel through an unfamiliar territory in order to learn about its secrets.", "A long, slender, rounded piece of wood or metal used as a support or staff.", "A body of traditions and knowledge on a subject held by a community.", "A length of thick strong cord made by twisting together strands of hemp."], b: ["ROLE", "PEER", "REEL", "PORE"] },
        { r: "PHOENIX", w: ["PHOENIX", "PHONE", "PINE", "HOPE"], d: ["A mythical bird that burns on a funeral pyre and rises reborn from ashes.", "An electronic telecommunication device used for voice and data transmission.", "An evergreen coniferous tree that has clusters of needle-shaped leaves.", "A feeling of expectation and desire for a certain good thing to happen."], b: ["OPEN", "NOPE", "HONE", "POX"] },
        { r: "ECLIPSE", w: ["ECLIPSE", "PIECE", "SLICE", "SLEEP"], d: ["An obscuring of light from one celestial body by the passage of another.", "A portion of an object or of material, produced by cutting, tearing, or break.", "A thin, broad piece of food, such as bread, meat, or cake, cut from a larger.", "A condition of body and mind that recurs for several hours every night."], b: ["LICE", "CLIP", "PEEL", "SLIP", "ELSE"] },
        { r: "VALIANT", w: ["VALIANT", "AVAIL", "LAVA", "VAIN"], d: ["Possessing or showing courage, steadfast determination, and heroic bravery.", "To help or benefit; to take advantage of an opportunity or resource.", "Hot molten or semifluid rock erupted from a volcano or fissure on earth.", "Having or showing an excessively high opinion of one's appearance or worth."], b: ["NAIL", "VIAL", "TAIL", "ALIT"] },
        { r: "RADIANCE", w: ["RADIANCE", "DANCER", "DRAIN", "ACID"], d: ["A glowing quality of brightness, beauty, and luminous energy.", "A performing artist who expresses emotions through rhythmic movement.", "A channel or pipe through which liquid is carried away steadily.", "A chemical substance with a pH less than 7 that neutralizes bases."], b: ["CARD", "RICE", "READ", "NEAR"] },
        { r: "UNIVERSE", w: ["UNIVERSE", "NURSE", "VEIN", "SIRE"], d: ["All existing matter and space considered as an interconnected whole.", "A trained professional devoted to caring for the sick and infirm.", "A blood vessel conveying oxygen-depleted blood back to the heart.", "A respectful term of address for a sovereign monarch or forefather."], b: ["RUNE", "SURE", "RISE", "USER"] },
        { r: "BLOSSOM", w: ["BLOSSOM", "BLOOM", "SOLO", "LOOM"], d: ["A flower or mass of vibrant flowers blooming brightly on a tree or bush.", "To produce flowers; a state of peak beauty, freshness, and vigor.", "A piece of vocal or instrumental music or activity performed by one person.", "An apparatus for making fabric by weaving yarn or thread under tension."], b: ["BOSS", "SLOB", "MOBS", "LOBS"] },
        { r: "DISCOVERY", w: ["DISCOVERY", "VOICE", "DIVER", "CORD"], d: ["The act of uncovering or gaining knowledge of something unknown.", "The sound produced in human vocal cords for speech and song.", "A person who plunges into deep waters for exploration or research.", "A flexible and durable twisted rope or electrical conductor line."], b: ["ROSE", "CORE", "RIDE", "VERY"] },
        { r: "HARMONY", w: ["HARMONY", "MAYOR", "HORN", "ARMY"], d: ["The pleasing combination of musical notes sounded simultaneously.", "The elected head of a municipal city government and public affairs.", "A hard permanent outgrowth on the head of cattle and antelopes.", "An organized military force equipped for fighting on land."], b: ["YARN", "ROAM", "HRAY", "MOAN"] },
        { r: "PIONEER", w: ["PIONEER", "PEON", "RIPE", "PORE"], d: ["A person who is among the first to explore or settle a new territory.", "A day laborer or unskilled worker in agricultural communities.", "Developed to the point of readiness for harvesting and eating.", "A minute opening in a surface through which fluids may pass."], b: ["IRON", "OPEN", "ROPE", "PINE"] },
        { r: "SYMPHONY", w: ["SYMPHONY", "HYMN", "SHOP", "PONY"], d: ["An elaborate musical composition for full orchestra in movements.", "A religious song or poem of praise to God or a divine figure.", "A building or room where goods or services are sold to the public.", "A horse of a small breed, typically under 14.2 hands high."], b: ["MOSH", "NOSH", "POSH", "SYPH"] },
        { r: "DESTINY", w: ["DESTINY", "DENSITY", "TIDY", "NEST"], d: ["The hidden power believed to control future events; one's fate.", "The degree of compactness of a substance; mass per unit volume.", "Arranged neatly and in good order; free from disorder or clutter.", "A structure built by birds as a place for laying eggs and rearing young."], b: ["SIDE", "TIDE", "DIET", "EDIT"] },
        { r: "RADIANT", w: ["RADIANT", "RAID", "RANT", "DART"], d: ["Sending out light; shining or glowing brightly with luminous heat.", "A rapid surprise attack on an enemy or an unexpected police search.", "To speak or declaim loudly, wildly, and impassionedly at length.", "A small pointed missile thrown by hand or shot in a game."], b: ["RAIN", "TRAIN", "ARID", "TARN"] },
        { r: "SPECTRUM", w: ["SPECTRUM", "SUPER", "CRUST", "MUSE"], d: ["A band of colors produced by separation of light by degree of refraction.", "Excellent; to a very great degree or of highest supreme quality.", "The hardened exterior surface of bread or the rocky outer layer of earth.", "A person or personified force who is the source of artistic inspiration."], b: ["PURE", "RUST", "TERM", "STEM"] },
        { r: "LUMINOUS", w: ["LUMINOUS", "LIONS", "SOUL", "SLIM"], d: ["Full of or shedding light; bright or shining in the deep darkness.", "Large, tawny-colored cat species native to Africa and northwest India.", "The spiritual or immaterial part of a human being or animal.", "Gracefully thin and slender in physical form or slight in likelihood."], b: ["LION", "LOIN", "SOIL", "LIMO"] },
        { r: "LEGENDARY", w: ["LEGENDARY", "LEAD", "YARD", "GLAD"], d: ["Remarkable enough to be famous; very well known across history.", "To guide someone along a route; or a heavy soft malleable metal.", "A unit of linear measure equal to 3 feet, or an enclosed ground.", "Pleased and delightful; grateful and expressing warm happiness."], b: ["LADY", "GEAR", "DEAL", "REAL"] },
        { r: "TRIUMPH", w: ["TRIUMPH", "THUMP", "RUMP", "TRIP"], d: ["A great victory, achievement, or condition of being completely victorious.", "A heavy dull thudding blow or sound of impact against a surface.", "The hind part of the body of an animal or cut of beef.", "A journey or excursion, especially for pleasure or exploration."], b: ["HURT", "TRIM", "PITH", "RUMP"] },
        { r: "CHAMPION", w: ["CHAMPION", "CHAIN", "PIANO", "CHIP"], d: ["A person who has defeated all rivals in a contest or competition.", "A series of linked metal rings used for fastening or pulling loads.", "A large acoustic musical keyboard instrument with hammer strings.", "A small piece of something removed by cutting, chopping, or breaking."], b: ["COIN", "CAMP", "MICH", "PICA"] },
        { r: "SOLITUDE", w: ["SOLITUDE", "SOLID", "SLIDE", "LUTE"], d: ["The state or situation of being alone in calm, peaceful contemplation.", "Firm and stable in shape; not liquid or gaseous in physical state.", "To move smoothly along a continuous surface while maintaining contact.", "A plucked stringed instrument with a long neck and rounded body."], b: ["SUIT", "TIED", "IDLE", "TOLD"] },
        { r: "MAJESTIC", w: ["MAJESTIC", "MIST", "MATE", "JEST"], d: ["Having or showing impressive beauty, dignity, or royal splendor.", "A cloud of tiny water droplets suspended in the atmosphere at or near earth's surface.", "A fellow member or joint occupant of a specified thing, or partner.", "A thing said or done for amusement; a joke or playful prank."], b: ["TAME", "MAST", "EAST", "STEAM"] },
        { r: "ETERNAL", w: ["ETERNAL", "ALERT", "LATER", "RENT"], d: ["Lasting or existing forever; without beginning or end in time.", "Quick to notice any unusual and potentially dangerous circumstances.", "At a time in the near or distant future; following a specified event.", "A regular payment made by a tenant to an owner for land or house."], b: ["LATE", "TEAL", "LEAN", "REAL"] },
        { r: "VICTORY", w: ["VICTORY", "CITY", "TRIO", "RIOT"], d: ["An act of defeating an enemy or opponent in a battle or competition.", "A large human settlement with extensive systems of housing and commerce.", "A group or set of three people or things engaged in performance.", "A violent disturbance of the peace by a crowd in public space."], b: ["CRY", "TOY", "ROT", "IVY"] },
        { r: "SERENITY", w: ["SERENITY", "ENTRY", "RESIN", "SENT"], d: ["The state of being calm, peaceful, and untroubled in spirit.", "An act of going or coming in; a place of entrance into a building.", "A sticky flammable organic substance, insoluble in water, exuded by trees.", "Caused to go or be taken to a particular destination by mail."], b: ["TIRE", "TREE", "RISE", "SITE"] },
        { r: "ADVENTURE", w: ["ADVENTURE", "TAVERN", "NERVE", "EVENT"], d: ["An unusual and exciting or daring journey, exploration, or experience.", "An establishment for the sale of beer and other drinks, or an inn.", "A fiber that transmits impulses of sensation to the brain or spinal cord.", "A thing that happens, especially one of importance or historic note."], b: ["TREAD", "DATER", "TRUE", "NEAT"] },
        { r: "PARADISE", w: ["PARADISE", "PRAISE", "SPIDER", "RAPID"], d: ["An ideal or idyllic place or state of supreme delight and bliss.", "The expression of approval or admiration for someone or something.", "An eight-legged predatory arachnid that spins intricate silk webs.", "Happening in a brief period of time or moving with great speed."], b: ["RIPE", "PAID", "SIDE", "DEAR"] },
        { r: "HORIZONS", w: ["HORIZONS", "HONOR", "SHORN", "SHIN"], d: ["The limits of a person's mental perception, experience, or interest.", "High respect; great esteem bestowed on integrity and virtue.", "Having the wool or hair shorn closely from an animal or fleece.", "The front part of the leg below the knee in human anatomy."], b: ["IRON", "HORN", "NOIR", "SOON"] },
        { r: "SPLENDOR", w: ["SPLENDOR", "DRONE", "SLOPE", "LEND"], d: ["Magnificent and splendid appearance; grand and impressive beauty.", "A low continuous humming sound or an unmanned remote aircraft.", "A surface of which one end or side is at a higher level than another.", "To grant to someone the use of a thing on the condition of return."], b: ["ROSE", "LONE", "DROP", "RODE"] },
        { r: "CREATIVITY", w: ["CREATIVITY", "ACTIVE", "TRACE", "RIVET"], d: ["The use of the imagination or original ideas to create something.", "Engaging or ready to engage in physically or mentally energetic work.", "Find or discover by investigation; or a mark left by passage.", "A short metal pin or bolt for holding together two plates of metal."], b: ["RACE", "RATE", "RICE", "CAVE"] },
        { r: "TELESCOPE", w: ["TELESCOPE", "SCOPE", "STEEL", "ELECT"], d: ["An optical instrument designed to make distant objects appear nearer.", "The opportunity or possibility to do or deal with something.", "A hard, strong alloy of iron with carbon used in structural fabrication.", "Choose to do something, or opt for someone to hold public office."], b: ["PEEL", "PEST", "POET", "TOLE"] },
        { r: "FANTASY", w: ["FANTASY", "NASTY", "STAY", "FAST"], d: ["The faculty or activity of imagining things, especially impossible ones.", "Highly unpleasant, offensive, or difficult to deal with.", "Remain in the same place or position; not depart or leave.", "Moving or capable of moving at high speed; rapid and swift."], b: ["FANS", "STAN", "ANAT", "AYAS"] },
        { r: "MIRACLE", w: ["MIRACLE", "CLAIM", "CLEAR", "MALE"], d: ["A surprising and welcome event inexplicable by natural laws.", "State or assert that something is the case, typically without proof.", "Easy to perceive, understand, or interpret; free from cloudiness.", "Of or denoting the sex that produces gametes, especially spermatozoa."], b: ["RICE", "MILE", "LIME", "ACRE"] },
        { r: "SUNRISE", w: ["SUNRISE", "SIREN", "RUIN", "RISEN"], d: ["The time in the morning when the sun appears over the horizon.", "A device that makes a loud prolonged signal or warning sound.", "The physical destruction or disintegration of something or state.", "Having moved upward or emerged from a lower to a higher position."], b: ["SURE", "USER", "SINE", "SIRS"] },
        { r: "TWILIGHT", w: ["TWILIGHT", "LIGHT", "TILT", "WILT"], d: ["The soft glowing light from the sky when the sun is below the horizon.", "The natural agent that stimulates sight and makes things visible.", "Move or cause to move into a sloping position; lean to one side.", "Become limp through heat, loss of water, or disease; droop."], b: ["WITH", "GILT", "TWIG", "LIT"] },
        { r: "STARLIGHT", w: ["STARLIGHT", "TRAIT", "STAIR", "SHIRT"], d: ["The light that comes from the stars across cosmic voids to earth.", "A distinguishing quality or characteristic, typically belonging to one.", "A set of steps leading from one level of a building to another.", "A garment for the upper body made of cotton, having sleeves and collar."], b: ["TAIL", "HAIR", "THIS", "STAR"] },
        { r: "MOONBEAM", w: ["MOONBEAM", "BEAM", "OMEN", "NAME"], d: ["A ray of moonlight shining through clouds onto the nighttime earth.", "A long, sturdy piece of squared timber or metal used in buildings.", "An event regarded as a portent of good or evil in the future.", "A word or set of words by which a person, animal, or thing is known."], b: ["BONE", "MANE", "MEAN", "MOAN"] },
        { r: "STREAM", w: ["STREAM", "SMART", "STEAM", "REST"], d: ["A small, narrow river of continuous flowing freshwater.", "Having or showing a high degree of mental acuity and quick intelligence.", "The invisible vapor into which water is converted when boiled.", "Ceasing work or strenuous movement in order to sleep or relax."], b: ["STAR", "TAME", "TEAM", "STEM"] },
        { r: "GARDEN", w: ["GARDEN", "DANGER", "GRAND", "GEAR"], d: ["A piece of ground used for growing flowers, fruit, or vegetables.", "The possibility of suffering harm, injury, or severe misfortune.", "Magnificent and imposing in appearance, size, scale, or dignity.", "A toothed wheel that works with others to alter machine speed."], b: ["DARE", "READ", "DEAN", "RANG"] },
        { r: "FOREST", w: ["FOREST", "FROST", "STORE", "FORT"], d: ["A large area covered chiefly with trees and undergrowth.", "A deposit of small white ice crystals formed on the ground or window.", "A quantity or supply of something kept for future use in reserve.", "A fortified building or strategic military position constructed."], b: ["ROSE", "SORE", "REST", "FRET"] },
        { r: "OCEAN", w: ["OCEAN", "CANOE", "ACNE", "ONCE"], d: ["A very large expanse of sea, in particular divided geographically.", "A narrow, light boat pointed at both ends and propelled with paddle.", "The occurrence of inflamed or infected sebaceous glands in skin.", "On one occasion or for one time only; formerly in the past."], b: ["CONE", "CANE", "AEON", "COEN"] },
        { r: "MEADOW", w: ["MEADOW", "DOME", "WADE", "MODE"], d: ["A piece of grassland, especially one used for hay or grazing.", "A rounded vault forming the roof of a building or structure.", "Walk with effort through water or another liquid or substance.", "A way or manner in which something occurs or is experienced."], b: ["MADE", "MEAD", "MAWED", "DEW"] },
        { r: "ISLAND", w: ["ISLAND", "LANDS", "DIAL", "SAID"], d: ["A piece of land entirely surrounded by oceans, seas, or rivers.", "Areas of ground, territories, or estates across geographic regions.", "A face of a clock or gauge displaying measurement indications.", "Uttered words, conveyed information, or expressed verbal thoughts."], b: ["LAND", "LAID", "NAIL", "SLID"] },
        { r: "DESERT", w: ["DESERT", "RESET", "STEER", "DEER"], d: ["A dry, barren area of land, especially one covered with sand.", "Set again or differently; restore a mechanism to initial state.", "Guide or control the movement of a vehicle, vessel, or course.", "A hoofed grazing or browsing animal with branched bony antlers."], b: ["REST", "REED", "SEED", "TREED"] },
        { r: "HARVEST", w: ["HARVEST", "SHARE", "EARTH", "STARE"], d: ["The season or process of gathering in crops from arable fields.", "A part or portion of a larger amount divided among several people.", "The planet on which we live; the world or the soil/ground.", "Look fixedly or vacantly at someone or something with eyes wide."], b: ["HEART", "HAVE", "HATE", "VEST"] },
        { r: "SPRING", w: ["SPRING", "GRIP", "RING", "SPIN"], d: ["The season after winter and before summer in which plants bud.", "Take and keep a firm hold of; grasp tightly with fingers.", "A small circular band, typically of precious metal, worn on finger.", "Turn or cause to turn or whirl rapidly around on an axis."], b: ["PING", "PRIG", "SIGN", "SNIP"] },
        { r: "SHADOW", w: ["SHADOW", "SHOW", "DASH", "WASH"], d: ["A dark area or shape produced by a body coming between rays of light.", "Allow or cause something to be visible; display or demonstrate.", "Run or travel somewhere in a great hurry; or a short sprint.", "Clean with water and, typically, soap or detergent."], b: ["SODA", "SHAD", "WOAD"] },
        { r: "WATERFALL", w: ["WATERFALL", "WATER", "TALL", "WALL"], d: ["A cascade of water falling from a height, formed when a river flows over a precipice.", "A colorless, transparent, odorless liquid forming seas, lakes, and rivers.", "Of great or more than average height, stature, or vertical elevation.", "A continuous vertical brick or stone structure that encloses or divides an area."], b: ["FARE", "LEAF", "FLAT", "FLEA"] },
        { r: "GOLDEN", w: ["GOLDEN", "LODGE", "LONE", "GOLD"], d: ["Made of or resembling gold; having a yellow color or luster.", "A small house at the gates of a park or in the forest mountains.", "Having no companions; solitary or single in location.", "A yellow precious metal, the chemical element of atomic number 79."], b: ["NODE", "OGLE", "LEND", "DONE"] },
        { r: "BRONZE", w: ["BRONZE", "BONE", "ROBE", "ZERO"], d: ["A yellowish-brown alloy of copper with up to one-third tin.", "Any of the pieces of hard tissue that make up the skeleton.", "A loose, flowing outer garment, especially one worn for ceremonies.", "The numerical value zero represented by the Arabic numeral 0."], b: ["BORE", "ZONE", "BREN", "EBO"] },
        { r: "SILVER", w: ["SILVER", "LIVER", "VEIL", "RISE"], d: ["A precious shiny grayish-white metal of high conductivity.", "A large lobed glandular organ in the abdomen of vertebrates.", "A piece of fine material worn by women to protect or conceal the face.", "Move from a lower position to a higher one; ascend or emerge."], b: ["VILE", "SIRE", "EVIL", "LIVE"] },
        { r: "DIAMOND", w: ["DIAMOND", "DOMAIN", "MAID", "MIND"], d: ["A precious stone consisting of a clear crystalline form of pure carbon.", "An area of territory owned or controlled by a ruler or government.", "A female domestic servant or an unmarried girl or young woman.", "The element of a person that enables them to be aware of the world."], b: ["MAIN", "DADO", "DAMN", "AMID"] },
        { r: "RUBIES", w: ["RUBIES", "BRIE", "BIER", "RUBE"], d: ["Precious stones consisting of corundum in varying crimson shades.", "A kind of soft, mild, creamy French cheese made from cow's milk.", "A movable frame on which a coffin or a corpse is placed before burial.", "An unsophisticated country person; an innocent rustic newcomer."], b: ["SURE", "RISE", "USER", "BUS"] },
        { r: "EMERALD", w: ["EMERALD", "DREAM", "REALM", "DEAL"], d: ["A bright green precious stone consisting of a chromium-rich variety of beryl.", "A series of thoughts, images, and sensations occurring in a person's mind during sleep.", "A kingdom or field of activity or interest across geographical boundaries.", "An agreement entered into by two or more parties for mutual benefit."], b: ["MADE", "LEAD", "DAME", "MALE"] },
        { r: "SAPPHIRE", w: ["SAPPHIRE", "SHAPE", "SPEAR", "HEAR"], d: ["A transparent precious stone, typically blue, that is a variety of corundum.", "The external form, contours, or outline of someone or something.", "A weapon with a long shaft and a pointed tip, used for thrusting or throwing.", "Perceive with the ear the sound made by someone or something."], b: ["HARE", "PAIR", "REAP", "AIRS"] },
        { r: "BREEZE", w: ["BREEZE", "BEER", "BEE", "ERE"], d: ["A gentle wind moving calmly across open fields or coasts.", "An alcoholic drink made from yeast-fermented malt flavoured with hops.", "A flying insect closely related to wasps and ants, known for making honey.", "Before in time or prior to an occurrence in poetical contexts."], b: ["ZEE", "BREE", "REE"] },
        { r: "BLIZZARD", w: ["BLIZZARD", "LIZARD", "BRAID", "BIRD"], d: ["A severe snowstorm with high winds and low visibility across arctic lands.", "A reptile that typically has a long body and tail, four legs, and rough skin.", "Threads of silk, cotton, or other material woven together into a cord.", "A warm-blooded egg-laying vertebrate distinguished by possession of feathers."], b: ["BAIL", "DIAL", "LAID", "ARID"] },
        { r: "THUNDER", w: ["THUNDER", "UNDER", "TREND", "HUNT"], d: ["The loud rumbling or crashing noise heard after a flash of lightning.", "Extending or directly below something, or at a lower elevation.", "A general direction in which something is developing or changing.", "To pursue and search diligently for game animals or valuable items."], b: ["RUDE", "TUNE", "TURN", "HERD"] },
        { r: "LIGHTNING", w: ["LIGHTNING", "NIGHT", "THING", "HINT"], d: ["The occurrence of a natural electrical discharge of very short duration between clouds.", "The period of darkness in each twenty-four hours from sunset to sunrise.", "An inanimate material object as distinct from a living sentient being.", "A slight or indirect indication or suggestion regarding an answer."], b: ["THIN", "TIN", "NIL", "GIN"] },
        { r: "ASTEROID", w: ["ASTEROID", "RATIO", "TRADE", "RADIO"], d: ["A small rocky body orbiting the sun, especially in planetary belts.", "The quantitative relation between two amounts showing frequency.", "The action of buying, selling, or exchanging goods and services.", "Transmission and reception of electromagnetic radio frequency signals."], b: ["STORE", "STARE", "TIDE", "DATE"] },
        { r: "METEOR", w: ["METEOR", "REMOTE", "METER", "MORE"], d: ["A small body of matter from outer space that enters the earth's atmosphere.", "Situated far from the main centres of population; distant and secluded.", "The fundamental unit of length in the metric system, equal to 100 centimetres.", "A greater or additional amount or degree of something desired."], b: ["ROTE", "TEEM", "MEET", "TORE"] },
        { r: "COMETS", w: ["COMETS", "SMOTE", "COST", "MOST"], d: ["Celestial objects consisting of a nucleus of ice and dust and a trailing tail.", "Struck with a firm blow or defeated heavily in historic battles.", "An amount that has to be paid or spent to buy or obtain something.", "Greatest in amount, quantity, or degree; majority portion."], b: ["SOME", "TOES", "COTE", "MOTE"] },
        { r: "NEBULA", w: ["NEBULA", "BLUE", "BALE", "LANE"], d: ["A giant cloud of dust and gas in space, often a nursery for newborn stars.", "Of a color intermediate between green and violet, as of the sky on sunny days.", "A large wrapped or bound bundle of paper, hay, or cotton commercial goods.", "A narrow road, path, or divided track in rural or maritime shipping routes."], b: ["BEAN", "ABLE", "LUNE", "ELAN"] },
        { r: "GALAXIES", w: ["GALAXIES", "AXLE", "GALE", "ALGAE"], d: ["Systems of millions or billions of stars, together with gas and interstellar dust.", "A rod or spindle passing through the center of a wheel or group of wheels.", "A very strong wind, typically between 32 and 63 miles per hour.", "A simple non-flowering and typically aquatic plant of a large group."], b: ["GALA", "AGILE", "LIES", "SAIL"] },
        { r: "SOLARIS", w: ["SOLARIS", "SAIL", "SOAR", "SILO"], d: ["Of or relating to the sun and stellar solar systems in science.", "A piece of material extended on a mast to catch the wind and propel a boat.", "Fly or rise high in the air effortlessly without wing flapping.", "A tall tower or pit on a farm used to store grain or bulk materials."], b: ["LAIR", "LIRA", "OARS", "ALSO"] },
        { r: "RAINBOW", w: ["RAINBOW", "WARN", "BROW", "BORN"], d: ["An arch of colors formed in the sky in certain circumstances, caused by refraction.", "Inform someone in advance of an impending danger, problem, or hurdle.", "The forehead or an elevated crest overlooking a scenic valley.", "Existing as a result of birth; having a natural inclination."], b: ["BARN", "ROAN", "ROB", "BOW"] },
        { r: "ZENITH", w: ["ZENITH", "THIN", "THEN", "NITE"], d: ["The time at which something is most powerful or successful; celestial summit.", "Having little, or too little, flesh or fat on the body; slender.", "At that time; at the time in question; or following immediately after.", "An informal or poetic variant spelling of night."], b: ["NET", "TEN", "HIT", "TIN"] },
        { r: "MARINER", w: ["MARINER", "MARINE", "MINER", "MARE"], d: ["A sailor or navigator on a ship across oceans and unmapped waters.", "Of, found in, or produced by the sea; oceanic life and waters.", "A person who works in a mine extracting coal, minerals, or gems.", "The female of a horse or other equine animal; adult mare."], b: ["RAIN", "REAR", "MAIN", "NAME"] },
        { r: "VOYAGER", w: ["VOYAGER", "GRAVY", "GROVE", "YEAR"], d: ["A person who goes on a long journey, typically by sea or into space.", "A sauce made from the juices that run naturally from meat during cooking.", "A small wood, orchard, or group of trees offering peaceful shade.", "The time taken by the earth to make one revolution around the sun."], b: ["GEAR", "ROVE", "VERY", "RAY"] },
        { r: "MONUMENT", w: ["MONUMENT", "MOUNT", "TENON", "NOTE"], d: ["A statue, building, or structure erected to commemorate a person.", "To climb up or ascend; or a high hill or mountain summit.", "A projecting piece of wood shaped to fit into a mortise joint.", "A brief record of facts, or a single tone of definite pitch in music."], b: ["MUTE", "NUN", "MEN", "NET"] },
        { r: "CASTLE", w: ["CASTLE", "SCALE", "CLEAT", "LACE"], d: ["A large building, typically of the medieval period, fortified against attack.", "A graduated range of values forming a system for measuring or grading.", "A T-shaped piece of metal or wood to which ropes may be fastened.", "A fine open fabric, typically of cotton or silk, depicting patterns."], b: ["TALE", "SALE", "LAST", "EAST"] },
        { r: "FORTRESS", w: ["FORTRESS", "ROSTER", "RESORT", "FORTS"], d: ["A military stronghold, especially a strongly fortified strategic position.", "A list or plan showing turns of duty or members of a collective team.", "A place that is a popular destination for vacations or recreation.", "Strongholds, garrisons, and fortified outposts protecting frontiers."], b: ["FRET", "ROSE", "SORE", "SORT"] },
        { r: "PALACE", w: ["PALACE", "PLACE", "PEAL", "CAPE"], d: ["A large and impressive building forming the official residence of royalty.", "A particular position, point, or area in space; a location.", "A loud ringing of a bell or bells, especially in chime sequences.", "A sleeveless cloak typically hanging from the neck over shoulders."], b: ["PACE", "LEAP", "PALE", "LACE"] },
        { r: "GLACIERS", w: ["GLACIERS", "RELIC", "GLARE", "CAGE"], d: ["Slowly moving masses or rivers of ice formed by snow accumulation on mountains.", "An object surviving from an earlier time, especially of historical value.", "A fierce, dazzling blinding light, or to stare in an angry, piercing manner.", "A structure of bars or wires in which birds or other animals are confined."], b: ["RACE", "RICE", "ACRE", "GALE"] },
        { r: "ICEBERG", w: ["ICEBERG", "CRIB", "RICE", "GIBE"], d: ["A large floating mass of ice detached from a glacier or ice sheet.", "A child's bed with high barred sides to prevent falling out.", "The starchy seeds of an Asian grass, cooked for food as staple.", "An insulting or taunting remark, or to utter mocking words."], b: ["BREE", "CERE", "BIG", "ICE"] },
        { r: "VOLCANOS", w: ["VOLCANOS", "SALON", "COAL", "CLAN"], d: ["Mountains or hills having a crater through which lava and rock erupt.", "A reception room in a large house or an establishment for hairdressing.", "A combustible black or dark brown rock consisting chiefly of carbonized matter.", "A close-knit group of interrelated families sharing ancestral roots."], b: ["LOAN", "COOL", "COON", "SOLO"] },
        { r: "FOUNTAIN", w: ["FOUNTAIN", "INFANT", "FAINT", "FONT"], d: ["An architectural water feature that jets a stream of water into the air.", "A very young child or baby in the earliest stage of human life.", "Barely perceptible in strength, brightness, or volume; slight.", "A set of printable or displayable text characters in a specific style."], b: ["AUNT", "INTO", "TUNA", "UNIT"] },
        { r: "CANYONS", w: ["CANYONS", "CANON", "COSY", "CYAN"], d: ["Deep gorges, typically one with a river flowing through it between cliffs.", "A general law, rule, principle, or criterion by which something is judged.", "Giving a feeling of comfort, warmth, and relaxation in home.", "A greenish-blue color which is one of the primary subtractive colors."], b: ["SCAN", "SOY", "SAY", "CONY"] },
        { r: "PLATEAU", w: ["PLATEAU", "PLATE", "PLEAT", "TALE"], d: ["An area of relatively level high ground elevated above surrounding land.", "A flat dish, typically circular, from which food is eaten or served.", "A double or multiple fold in a garment or fabric, held by stitching.", "A fictitious or true narrative story, especially one imaginatively recounted."], b: ["LATE", "PEAL", "PALE", "LEAP"] },
        { r: "JUNGLES", w: ["JUNGLES", "GLENS", "LUNGE", "GLUE"], d: ["Areas of land overgrown with dense forest and tangled vegetation.", "Narrow valleys, typically one that is long, deep, and secluded.", "A sudden forward thrust of the body with an arm outstretched.", "An adhesive substance used for sticking objects or materials together."], b: ["LUGS", "SLUG", "LENS", "GELS"] },
        { r: "REEFS", w: ["REEFS", "FREE", "FEES", "SERE"], d: ["Ridges of jagged rock, coral, or sand just above or below sea surface.", "Able to act or be done as one wishes and not under restraint.", "Payments made to a professional person or institution for advice.", "Dry or withered; vegetation shrivelled by arid heat."], b: ["SEE", "REF", "FEE", "ERE"] },
        { r: "LAGOONS", w: ["LAGOONS", "LOAN", "SONG", "SOON"], d: ["Stretches of salt water separated from the sea by a low sandbank.", "A thing that is borrowed, especially a sum of money expected to be paid.", "A short poem or other set of words set to music or meant to be sung.", "In or after a short time; early in the anticipated sequence."], b: ["SLOG", "GOAL", "LOGS", "NAGS"] },
        { r: "VOLCANO", w: ["VOLCANO", "VOCAL", "COLON", "OVAL"], d: ["A mountain having a crater through which lava and rock fragments erupt.", "Relating to the human voice, speech production, and singing.", "The main part of the large intestine, extending from the caecum to rectum.", "Having a rounded and slightly elongated outline or shape like an egg."], b: ["CLAN", "LOAN", "COOL", "COAL"] },
        { r: "CAVERNS", w: ["CAVERNS", "CRANE", "CARVE", "RAVEN"], d: ["Caves, or chambers in a cave, typically large and dark underground.", "A tall, long-legged and long-necked bird of open wetlands.", "Cut a hard material in order to produce an aesthetically carved figure.", "A large heavily built black bird of the crow family with throat feathers."], b: ["EARN", "ACRE", "CAVE", "RACE"] },
        { r: "CRATERS", w: ["CRATERS", "CRATER", "CARTER", "CARE"], d: ["Large bowl-shaped cavities in the ground caused by explosion or impact.", "A large, bowl-shaped cavity in the ground or on a celestial body.", "A person who drives a cart or operates freight transport wagons.", "Feel concern or interest; attach importance to someone's welfare."], b: ["RACE", "RATE", "TEAR", "ACRE"] },
        { r: "GROTTOS", w: ["GROTTOS", "ROOT", "TOOT", "TROT"], d: ["Picturesque small caves, especially artificial ones in a park or garden.", "The basic cause, source, or origin of something developing.", "A short, sharp sound made by a horn or whistle on vehicles.", "Proceed or cause to proceed at a pace faster than a walk."], b: ["SOOT", "TORO", "GROT", "SORT"] },
        { r: "HARBORS", w: ["HARBORS", "HARBOR", "BOAR", "ROAR"], d: ["Sheltered ports where seafaring vessels moor safely from rough seas.", "A place on the coast where ships and yachts may find refuge from waves.", "A tusked wild pig from which domestic swine are descended.", "A full, deep, prolonged cry uttered by a lion or engine."], b: ["BARS", "OARS", "BASH", "SOAR"] },
        { r: "ANCHORS", w: ["ANCHORS", "ANCHOR", "ROACH", "ACORN"], d: ["Heavy metal forged devices dropped overboard to moor ships securely.", "A heavy iron hook cast into seabed mud to keep a ship from drifting.", "A freshwater fish of the carp family with a greenish-brown body.", "The oval nut of the oak tree, typically enclosed in a woody cup."], b: ["CHAR", "CASH", "ARCH", "HORN"] },
        { r: "BEACONS", w: ["BEACONS", "BEACON", "BACON", "CONE"], d: ["Prominent signaling fires or guiding radio towers on coastal capes.", "A light or fire set up on high ground as a guiding warning signal.", "Cured meat from the sides and belly of a pig, sliced thin and fried.", "A solid or hollow object which tapers from a circular base to a point."], b: ["BEAN", "ONCE", "BASE", "BONE"] },
        { r: "COMPASS", w: ["COMPASS", "SPASM", "PASS", "MASS"], d: ["An instrument containing a magnetized needle showing magnetic north.", "A sudden involuntary muscular contraction or sudden burst of emotion.", "To move past, go beyond, or successfully complete a test of skill.", "A large body of matter with no definite shape, or density measure."], b: ["SAMP", "MAPS", "MOSS", "SAP"] },
        { r: "VOYAGES", w: ["VOYAGES", "VOYAGE", "SAGE", "SAVE"], d: ["Historic expeditions across oceans and unmapped frontiers of discovery.", "A long journey involving travel by sea, air, or in outer space.", "An aromatic plant with grayish-green leaves used in cooking, or wise.", "To rescue someone or something from danger, harm, loss, or ruin."], b: ["GAVE", "SEGA", "GOES", "EASY"] }
    ];

    function generate100Levels(lang) {
        const list = [];
        const rawList = lang === 'id' ? ID_MASTER_LEVELS : EN_MASTER_LEVELS;

        for (let i = 0; i < 100; i++) {
            const item = rawList[i];
            const counts = {};
            const sourceWords = item.r ? [item.r, ...item.w] : item.w;
            sourceWords.forEach(word => {
                const wC = {};
                for (let c of word) wC[c] = (wC[c] || 0) + 1;
                for (let c in wC) counts[c] = Math.max(counts[c] || 0, wC[c]);
            });
            const letters = [];
            for (let c in counts) {
                for (let k = 0; k < counts[c]; k++) letters.push(c);
            }
            for (let j = letters.length - 1; j > 0; j--) {
                const r = Math.floor(Math.random() * (j + 1));
                [letters[j], letters[r]] = [letters[r], letters[j]];
            }

            const defs = {};
            if (Array.isArray(item.d)) {
                for (let k = 0; k < item.w.length; k++) {
                    defs[item.w[k]] = item.d[k] || (lang === 'id' ? `Kosa kata Bahasa Indonesia: "${item.w[k]}".` : `English vocabulary term: "${item.w[k]}".`);
                }
            } else {
                defs[item.w[0]] = item.d;
                for (let k = 1; k < item.w.length; k++) {
                    defs[item.w[k]] = lang === 'id'
                        ? `Kosa kata Bahasa Indonesia: "${item.w[k]}".`
                        : `English vocabulary term: "${item.w[k]}".`;
                }
            }

            list.push({
                level: i + 1,
                language: lang,
                root: item.r,
                letters: letters,
                targets: item.w,
                bonus: item.b || ["ARCADE", "GEM", "STAR", "WIN"],
                definitions: defs
            });
        }
        return list;
    }

    const GAME_LEVELS = {
        id: generate100Levels('id'),
        en: generate100Levels('en')
    };

    // ==========================================
    // 4. SEPARATED SCENIC ARCHIVES (INDO & EN)
    // ==========================================
    const SCENIC_ARCHIVE_ID = [
        {
            level: 1,
            title: "Biru Samudra (Bawaan)",
            themeClass: "bg-id-savana",
            previewGradient: "linear-gradient(135deg, #09111e, #11223b, #060c17)",
            desc: "Gradasi warna biru laut gelap yang tenang dan elegan sebagai tema awal permainan."
        },
        {
            level: 10,
            title: "Hijau Zamrud",
            themeClass: "bg-id-rainforest",
            previewGradient: "linear-gradient(135deg, #04191c, #082d2f, #031214)",
            desc: "Kilau sejuk warna hijau zamrud nan asri yang menyegarkan mata."
        },
        {
            level: 25,
            title: "Merah Bara",
            themeClass: "bg-id-bromo",
            previewGradient: "linear-gradient(135deg, #180d1e, #291533, #0d0712)",
            desc: "Semburat warna merah bara membara penuh ketegasan dan energi."
        },
        {
            level: 50,
            title: "Biru Toska Neon",
            themeClass: "bg-id-rajaampat",
            previewGradient: "linear-gradient(135deg, #031c2e, #063554, #010f1a)",
            desc: "Cahaya warna biru toska neon berpadu biru laut memancarkan aura futuristik."
        },
        {
            level: 75,
            title: "Kuning Keemasan",
            themeClass: "bg-id-borobudur",
            previewGradient: "linear-gradient(135deg, #101528, #1c2647, #090c17)",
            desc: "Pancaran kehangatan warna emas temaram nan mewah melambangkan kejayaan."
        }
    ];

    const SCENIC_ARCHIVE_EN = [
        {
            level: 1,
            title: "Emerald Teal (Default)",
            themeClass: "bg-en-highlands",
            previewGradient: "linear-gradient(135deg, #081a24, #112c3b, #051017)",
            desc: "Deep mystic teal and emerald glow offering a tranquil atmosphere."
        },
        {
            level: 10,
            title: "Cobalt Ice Blue",
            themeClass: "bg-en-rockies",
            previewGradient: "linear-gradient(135deg, #0f172a, #1e293b, #080d1a)",
            desc: "Crisp icy blue hues radiating clarity, sharpness, and calm focus."
        },
        {
            level: 25,
            title: "Crimson Amber",
            themeClass: "bg-en-canyon",
            previewGradient: "linear-gradient(135deg, #1f1013, #36171f, #10080a)",
            desc: "Vibrant warm crimson and amber gradients radiating intense energy."
        },
        {
            level: 50,
            title: "Neon Violet Purple",
            themeClass: "bg-en-aurora",
            previewGradient: "linear-gradient(135deg, #081024, #121c3b, #040814)",
            desc: "Luminescent ultraviolet and magenta streams glowing with cyberpunk elegance."
        },
        {
            level: 75,
            title: "Electric Ocean Cyan",
            themeClass: "bg-en-pacific",
            previewGradient: "linear-gradient(135deg, #02172b, #072a4d, #010d19)",
            desc: "Vivid electric cyan waves descending into deep cosmic midnight."
        }
    ];

    // ==========================================
    // 5. ADVANCED TEBAK GAMBAR REBUS PUZZLE TIERS
    // ==========================================
    const TEBAK_GAMBAR_TIERS = {
        easy: [
            {
                id: "e1",
                clue: "Benda langit bersinar perak di malam hari:",
                answer: "BULAN",
                hint: "B _ L _ N",
                rebus: [
                    { icon: "🌙", sub: "Bulan" }
                ]
            },
            {
                id: "e2",
                clue: "Alat transportasi roda dua yang dikayuh santai:",
                answer: "SEPEDA",
                hint: "S _ P _ D _",
                rebus: [
                    { icon: "🚲", sub: "Sepeda" }
                ]
            },
            {
                id: "e3",
                clue: "Minuman seduhan hangat beraroma khas penahan kantuk:",
                answer: "KOPI",
                hint: "K _ P _",
                rebus: [
                    { icon: "☕", sub: "Kopi" }
                ]
            },
            {
                id: "e4",
                clue: "Jendela ilmu bertuliskan rangkaian kata dan informasi:",
                answer: "BUKU",
                hint: "B _ K _",
                rebus: [
                    { icon: "📖", sub: "Buku" }
                ]
            },
            {
                id: "e5",
                clue: "Hiasan kepala lambang kemuliaan raja dan ratu kerajaan:",
                answer: "MAHKOTA",
                hint: "M _ H K _ T _",
                rebus: [
                    { icon: "👑", sub: "Mahkota" }
                ]
            },
            {
                id: "e6",
                clue: "Bagian tanaman elok yang bermekaran di musim semi:",
                answer: "BUNGA",
                hint: "B _ N G _",
                rebus: [
                    { icon: "🌸", sub: "Bunga" }
                ]
            },
            {
                id: "e7",
                clue: "Bintang tata surya pembawa terang di siang hari:",
                answer: "MATAHARI",
                hint: "M _ T _ H _ R _",
                rebus: [
                    { icon: "☀️", sub: "Matahari" }
                ]
            },
            {
                id: "e8",
                clue: "Lensa pembantu penglihatan atau pelindung mata dari silau:",
                answer: "KACAMATA",
                hint: "K _ C _ M _ T _",
                rebus: [
                    { icon: "👓", sub: "Kacamata" }
                ]
            },
            {
                id: "e9",
                clue: "Alat penunjuk waktu berjarum detik, menit, dan jam:",
                answer: "JAM",
                hint: "J _ M",
                rebus: [
                    { icon: "⏰", sub: "Jam" }
                ]
            },
            {
                id: "e10",
                clue: "Burung besi penjelajah langit antarkota dan benua:",
                answer: "PESAWAT",
                hint: "P _ S _ W _ T",
                rebus: [
                    { icon: "✈️", sub: "Pesawat" }
                ]
            },
            {
                id: "e11",
                clue: "Pelindung andalan saat hujan deras maupun terik matahari:",
                answer: "PAYUNG",
                hint: "P _ Y _ N G",
                rebus: [
                    { icon: "☂️", sub: "Payung" }
                ]
            },
            {
                id: "e12",
                clue: "Alas kaki pelindung kaki saat berolahraga dan berjalan:",
                answer: "SEPATU",
                hint: "S _ P _ T _",
                rebus: [
                    { icon: "👟", sub: "Sepatu" }
                ]
            },
            {
                id: "e13",
                clue: "Alat pengabadi momen indah dalam bentuk jepretan foto:",
                answer: "KAMERA",
                hint: "K _ M _ R _",
                rebus: [
                    { icon: "📷", sub: "Kamera" }
                ]
            },
            {
                id: "e14",
                clue: "Alat musik berdawai yang dimainkan dengan cara dipetik:",
                answer: "GITAR",
                hint: "G _ T _ R",
                rebus: [
                    { icon: "🎸", sub: "Gitar" }
                ]
            },
            {
                id: "e15",
                clue: "Buah berkulit kuning manis bernutrisi tinggi:",
                answer: "PISANG",
                hint: "P _ S _ N G",
                rebus: [
                    { icon: "🍌", sub: "Pisang" }
                ]
            },
            {
                id: "e16",
                clue: "Serangga bersayap elok hasil metamorfosis kepompong:",
                answer: "KUPU KUPU",
                hint: "K _ P _   K _ P _",
                rebus: [
                    { icon: "🦋", sub: "Kupu Kupu" }
                ]
            },
            {
                id: "e17",
                clue: "Hewan peliharaan lucu berbulu halus yang suka mengeong:",
                answer: "KUCING",
                hint: "K _ C _ N G",
                rebus: [
                    { icon: "🐱", sub: "Kucing" }
                ]
            },
            {
                id: "e18",
                clue: "Perhiasan melingkar di jari perlambang ikatan janji:",
                answer: "CINCIN",
                hint: "C _ N C _ N",
                rebus: [
                    { icon: "💍", sub: "Cincin" }
                ]
            },
            {
                id: "e19",
                clue: "Alat pemotong berkeping dua untuk kertas atau kain:",
                answer: "GUNTING",
                hint: "G _ N T _ N G",
                rebus: [
                    { icon: "✂️", sub: "Gunting" }
                ]
            },
            {
                id: "e20",
                clue: "Batang penerang bersumbu yang dinyalakan saat gelap gulita:",
                answer: "LILIN",
                hint: "L _ L _ N",
                rebus: [
                    { icon: "🕯️", sub: "Lilin" }
                ]
            },
            {
                id: "e21",
                clue: "Transportasi massal beroda besi meluncur di atas rel baja:",
                answer: "KERETA",
                hint: "K _ R _ T _",
                rebus: [
                    { icon: "🚆", sub: "Kereta" }
                ]
            },
            {
                id: "e22",
                clue: "Buah segar manis renyah berwarna merah menyehatkan:",
                answer: "APEL",
                hint: "A P _ L",
                rebus: [
                    { icon: "🍎", sub: "Apel" }
                ]
            },
            {
                id: "e23",
                clue: "Wadah bertali pundak untuk membawa buku ke sekolah:",
                answer: "TAS",
                hint: "T _ S",
                rebus: [
                    { icon: "🎒", sub: "Tas" }
                ]
            },
            {
                id: "e24",
                clue: "Tempat bernaung dan pulang berkumpul bersama keluarga:",
                answer: "RUMAH",
                hint: "R _ M _ H",
                rebus: [
                    { icon: "🏠", sub: "Rumah" }
                ]
            },
            {
                id: "e25",
                clue: "Camilan manis dingin penyegar dahaga saat cuaca terik:",
                answer: "ES KRIM",
                hint: "E S   K R _ M",
                rebus: [
                    { icon: "🍦", sub: "Es Krim" }
                ]
            }
        ],
        normal: [
            {
                id: "n1",
                clue: "Gabungan 2 Clue: Bunga berduri anggun + Warna berani:",
                answer: "MAWAR MERAH",
                aliases: ["MAWARMERAH"],
                hint: "M _ W _ R   M _ R _ H",
                rebus: [
                    { icon: "🌹", sub: "Mawar" },
                    { symbol: "+" },
                    { icon: "🔴", sub: "Merah" }
                ]
            },
            {
                id: "n2",
                clue: "Gabungan 2 Clue: Tempat makan umum untuk bersantap hidangan lezat:",
                answer: "RUMAH MAKAN",
                aliases: ["RUMAHMAKAN"],
                hint: "R _ M _ H   M _ K _ N",
                rebus: [
                    { icon: "🏠", sub: "Rumah" },
                    { symbol: "+" },
                    { icon: "🍽️", sub: "Makan" }
                ]
            },
            {
                id: "n3",
                clue: "Gabungan 2 Clue: Kain kecil di saku untuk menyeka keringat:",
                answer: "SAPU TANGAN",
                aliases: ["SAPUTANGAN"],
                hint: "S _ P _   T _ N G _ N",
                rebus: [
                    { icon: "🧹", sub: "Sapu" },
                    { symbol: "+" },
                    { icon: "✋", sub: "Tangan" }
                ]
            },
            {
                id: "n4",
                clue: "Gabungan 2 Clue: Tanaman bunga berwarna kuning cerah yang selalu menghadap sinar:",
                answer: "BUNGA MATAHARI",
                aliases: ["BUNGAMATAHARI"],
                hint: "B _ N G _   M _ T _ H _ R _",
                rebus: [
                    { icon: "🌸", sub: "Bunga" },
                    { symbol: "+" },
                    { icon: "☀️", sub: "Matahari" }
                ]
            },
            {
                id: "n5",
                clue: "Gabungan 2 Clue: Pedagang emperan trotoar jalan:",
                answer: "KAKI LIMA",
                aliases: ["KAKILIMA", "KAKI 5", "KAKI-LIMA"],
                hint: "K _ K _   L _ M _",
                rebus: [
                    { icon: "🦵", sub: "Kaki" },
                    { symbol: "+" },
                    { icon: "🖐️", sub: "Lima" }
                ]
            },
            {
                id: "n6",
                clue: "Gabungan 2 Clue: Minuman lezat kental manis bergizi:",
                answer: "SUSU COKELAT",
                aliases: ["SUSU COKLAT", "SUSUCOKELAT", "SUSUCOKLAT"],
                hint: "S _ S _   C _ K _ L _ T",
                rebus: [
                    { icon: "🥛", sub: "Susu" },
                    { symbol: "+" },
                    { icon: "🍫", sub: "Cokelat" }
                ]
            },
            {
                id: "n7",
                clue: "Gabungan 2 Clue: Minuman seduhan pekat bercampur susu:",
                answer: "KOPI SUSU",
                aliases: ["KOPISUSU"],
                hint: "K _ P _   S _ S _",
                rebus: [
                    { icon: "☕", sub: "Kopi" },
                    { symbol: "+" },
                    { icon: "🥛", sub: "Susu" }
                ]
            },
            {
                id: "n8",
                clue: "Gabungan 2 Clue: Pelindung mata saat cuaca terik matahari:",
                answer: "KACAMATA HITAM",
                aliases: ["KACAMATAHITAM"],
                hint: "K _ C _ M _ T _   H _ T _ M",
                rebus: [
                    { icon: "👓", sub: "Kacamata" },
                    { symbol: "+" },
                    { icon: "⚫", sub: "Hitam" }
                ]
            },
            {
                id: "n9",
                clue: "Gabungan 2 Clue: Penunjuk waktu yang melingkar di pergelangan:",
                answer: "JAM TANGAN",
                aliases: ["JAMTANGAN"],
                hint: "J _ M   T _ N G _ N",
                rebus: [
                    { icon: "⏰", sub: "Jam" },
                    { symbol: "+" },
                    { icon: "✋", sub: "Tangan" }
                ]
            },
            {
                id: "n10",
                clue: "Gabungan 2 Clue: Masa liburan romantis pasangan pengantin baru:",
                answer: "BULAN MADU",
                aliases: ["BULANMADU"],
                hint: "B _ L _ N   M _ D _",
                rebus: [
                    { icon: "🌙", sub: "Bulan" },
                    { symbol: "+" },
                    { icon: "🍯", sub: "Madu" }
                ]
            },
            {
                id: "n11",
                clue: "Gabungan 2 Clue: Oleh-oleh sepulang bepergian dari luar kota:",
                answer: "BUAH TANGAN",
                aliases: ["BUAHTANGAN"],
                hint: "B _ _ H   T _ N G _ N",
                rebus: [
                    { icon: "🍎", sub: "Buah" },
                    { symbol: "+" },
                    { icon: "✋", sub: "Tangan" }
                ]
            },
            {
                id: "n12",
                clue: "Gabungan 2 Clue: Angkutan rel bermesin bertenaga lokomotif:",
                answer: "KERETA API",
                aliases: ["KERETAAPI"],
                hint: "K _ R _ T _   A P _",
                rebus: [
                    { icon: "🚆", sub: "Kereta" },
                    { symbol: "+" },
                    { icon: "🔥", sub: "Api" }
                ]
            },
            {
                id: "n13",
                clue: "Gabungan 2 Clue: Tetesan bening saat menangis sedih atau terharu:",
                answer: "AIR MATA",
                aliases: ["AIRMATA"],
                hint: "A _ R   M _ T _",
                rebus: [
                    { icon: "💧", sub: "Air" },
                    { symbol: "+" },
                    { icon: "👁️", sub: "Mata" }
                ]
            },
            {
                id: "n14",
                clue: "Gabungan 2 Clue: Pihak yang dijadikan sasaran tuduhan bersalah:",
                answer: "KAMBING HITAM",
                aliases: ["KAMBINGHITAM"],
                hint: "K _ M B _ N G   H _ T _ M",
                rebus: [
                    { icon: "🐐", sub: "Kambing" },
                    { symbol: "+" },
                    { icon: "⚫", sub: "Hitam" }
                ]
            },
            {
                id: "n15",
                clue: "Gabungan 2 Clue: Perlengkapan sekolah untuk mencatat pelajaran:",
                answer: "BUKU TULIS",
                aliases: ["BUKUTULIS"],
                hint: "B _ K _   T _ L _ S",
                rebus: [
                    { icon: "📖", sub: "Buku" },
                    { symbol: "+" },
                    { icon: "✍️", sub: "Tulis" }
                ]
            },
            {
                id: "n16",
                clue: "Gabungan 2 Clue: Hewan laut unik berduri berbentuk bintang:",
                answer: "BINTANG LAUT",
                aliases: ["BINTANGLAUT"],
                hint: "B _ N T _ N G   L _ _ T",
                rebus: [
                    { icon: "⭐", sub: "Bintang" },
                    { symbol: "+" },
                    { icon: "🌊", sub: "Laut" }
                ]
            },
            {
                id: "n17",
                clue: "Gabungan 2 Clue: Satwa bahari mungil unik yang berenang tegak:",
                answer: "KUDA LAUT",
                aliases: ["KUDALAUT"],
                hint: "K _ D _   L _ _ T",
                rebus: [
                    { icon: "🐴", sub: "Kuda" },
                    { symbol: "+" },
                    { icon: "🌊", sub: "Laut" }
                ]
            },
            {
                id: "n18",
                clue: "Gabungan 2 Clue: Ungkapan tidak mau ikut bertanggung jawab:",
                answer: "CUCI TANGAN",
                aliases: ["CUCITANGAN"],
                hint: "C _ C _   T _ N G _ N",
                rebus: [
                    { icon: "🧼", sub: "Cuci" },
                    { symbol: "+" },
                    { icon: "✋", sub: "Tangan" }
                ]
            },
            {
                id: "n19",
                clue: "Gabungan 2 Clue: Istilah gelar keturunan ningrat atau bangsawan:",
                answer: "DARAH BIRU",
                aliases: ["DARAHBIRU"],
                hint: "D _ R _ H   B _ R _",
                rebus: [
                    { icon: "🩸", sub: "Darah" },
                    { symbol: "+" },
                    { icon: "🔵", sub: "Biru" }
                ]
            },
            {
                id: "n20",
                clue: "Gabungan 2 Clue: Alas kaki khusus untuk bertanding di lapangan hijau:",
                answer: "SEPATU BOLA",
                aliases: ["SEPATUBOLA"],
                hint: "S _ P _ T _   B _ L _",
                rebus: [
                    { icon: "👟", sub: "Sepatu" },
                    { symbol: "+" },
                    { icon: "⚽", sub: "Bola" }
                ]
            }
        ],
        hard: [
            {
                id: "h1",
                clue: "Teka-teki 3 Clue: Ubah huruf pada visual untuk membentuk warna lembut!",
                answer: "BAJU MERAH MUDA",
                aliases: ["BAJUMERAHMUDA"],
                hint: "B _ J _   M _ R _ H   M _ D _",
                rebus: [
                    { icon: "🪨", sub: "BATU", strike: "T", replace: "J" },
                    { symbol: "+" },
                    { icon: "🔴", sub: "MERAH" },
                    { symbol: "+" },
                    { icon: "🐴", sub: "KUDA", strike: "K", replace: "M" }
                ]
            },
            {
                id: "h2",
                clue: "Teka-teki 3 Clue: Ganti huruf awal dan tengah untuk menyusun benda milik bersama!",
                answer: "TOPI BARU KITA",
                aliases: ["TOPIBARUKITA"],
                hint: "T _ P _   B _ R _   K _ T _",
                rebus: [
                    { icon: "☕", sub: "KOPI", strike: "K", replace: "T" },
                    { symbol: "+" },
                    { icon: "🪨", sub: "BATU", strike: "T", replace: "R" },
                    { symbol: "+" },
                    { icon: "🎀", sub: "PITA", strike: "P", replace: "K" }
                ]
            },
            {
                id: "h3",
                clue: "Teka-teki 3 Clue: Ganti huruf awal tiap gambar menjadi istilah kebahasaan!",
                answer: "SUKU KATA BARU",
                aliases: ["SUKUKATABARU"],
                hint: "S _ K _   K _ T _   B _ R _",
                rebus: [
                    { icon: "📖", sub: "BUKU", strike: "B", replace: "S" },
                    { symbol: "+" },
                    { icon: "👁️", sub: "MATA", strike: "M", replace: "K" },
                    { symbol: "+" },
                    { icon: "🪨", sub: "BATU", strike: "T", replace: "R" }
                ]
            },
            {
                id: "h4",
                clue: "Teka-teki 3 Clue: Sesuaikan huruf pada gambar untuk menggambarkan sifat terpuji!",
                answer: "ANAK MUDA RAMAH",
                aliases: ["ANAKMUDARAMAH"],
                hint: "A N _ K   M _ D _   R _ M _ H",
                rebus: [
                    { icon: "🧒", sub: "ANAK" },
                    { symbol: "+" },
                    { icon: "🐴", sub: "KUDA", strike: "K", replace: "M" },
                    { symbol: "+" },
                    { icon: "🏠", sub: "RUMAH", strike: "U", replace: "A" }
                ]
            },
            {
                id: "h5",
                clue: "Teka-teki 3 Clue: Ubah huruf depan balon dan gabungkan dengan prestasi tertinggi!",
                answer: "CALON JUARA DUNIA",
                aliases: ["CALONJUARADUNIA"],
                hint: "C _ L _ N   J _ _ R _   D _ N _ _",
                rebus: [
                    { icon: "🎈", sub: "BALON", strike: "B", replace: "C" },
                    { symbol: "+" },
                    { icon: "🏆", sub: "JUARA" },
                    { symbol: "+" },
                    { icon: "🌍", sub: "DUNIA" }
                ]
            },
            {
                id: "h6",
                clue: "Teka-teki 3 Clue: Ganti huruf depan ketiga gambar untuk nama tempat perawatan!",
                answer: "SALON KUKU RAPI",
                aliases: ["SALONKUKURAPI"],
                hint: "S _ L _ N   K _ K _   R _ P _",
                rebus: [
                    { icon: "🎈", sub: "BALON", strike: "B", replace: "S" },
                    { symbol: "+" },
                    { icon: "📖", sub: "BUKU", strike: "B", replace: "K" },
                    { symbol: "+" },
                    { icon: "🐄", sub: "SAPI", strike: "S", replace: "R" }
                ]
            },
            {
                id: "h7",
                clue: "Teka-teki 3 Clue: Ubah huruf depan benda dan gabungkan dengan jenis air minum!",
                answer: "GALON AIR TAWAR",
                aliases: ["GALONAIRTAWAR"],
                hint: "G _ L _ N   A _ R   T _ W _ R",
                rebus: [
                    { icon: "🎈", sub: "BALON", strike: "B", replace: "G" },
                    { symbol: "+" },
                    { icon: "💧", sub: "AIR" },
                    { symbol: "+" },
                    { icon: "🌹", sub: "MAWAR", strike: "M", replace: "T" }
                ]
            },
            {
                id: "h8",
                clue: "Teka-teki 3 Clue: Rangkai kata tentang kelezatan aroma minuman hangat!",
                answer: "CITA RASA KOPI",
                aliases: ["CITARASAKOPI"],
                hint: "C _ T _   R _ S _   K _ P _",
                rebus: [
                    { icon: "🎀", sub: "PITA", strike: "P", replace: "C" },
                    { symbol: "+" },
                    { icon: "🤴", sub: "RAJA", strike: "J", replace: "S" },
                    { symbol: "+" },
                    { icon: "☕", sub: "KOPI" }
                ]
            },
            {
                id: "h9",
                clue: "Teka-teki 3 Clue: Ganti huruf depan pisau untuk penawar perasaan gundah!",
                answer: "OBAT HATI RISAU",
                aliases: ["OBATHATIRISAU"],
                hint: "O B _ T   H _ T _   R _ S _ U",
                rebus: [
                    { icon: "💊", sub: "OBAT" },
                    { symbol: "+" },
                    { icon: "❤️", sub: "HATI" },
                    { symbol: "+" },
                    { icon: "🔪", sub: "PISAU", strike: "P", replace: "R" }
                ]
            },
            {
                id: "h10",
                clue: "Teka-teki 3 Clue: Tukar huruf tengah pada kapal dan raja untuk tugas penjagaan!",
                answer: "KAWAL KOTA RAYA",
                aliases: ["KAWALKOTARAYA"],
                hint: "K _ W _ L   K _ T _   R _ Y _",
                rebus: [
                    { icon: "🚢", sub: "KAPAL", strike: "P", replace: "W" },
                    { symbol: "+" },
                    { icon: "🏙️", sub: "KOTA" },
                    { symbol: "+" },
                    { icon: "🤴", sub: "RAJA", strike: "J", replace: "Y" }
                ]
            },
            {
                id: "h11",
                clue: "Teka-teki 3 Clue: Ubah huruf depan nasi dan sapi untuk kelengkapan busana!",
                answer: "DASI HITAM RAPI",
                aliases: ["DASIHITAMRAPI"],
                hint: "D _ S _   H _ T _ M   R _ P _",
                rebus: [
                    { icon: "🍚", sub: "NASI", strike: "N", replace: "D" },
                    { symbol: "+" },
                    { icon: "⚫", sub: "HITAM" },
                    { symbol: "+" },
                    { icon: "🐄", sub: "SAPI", strike: "S", replace: "R" }
                ]
            },
            {
                id: "h12",
                clue: "Teka-teki 3 Clue: Ubah huruf depan buku dan huruf tengah raja untuk buah manis!",
                answer: "DUKU RASA MADU",
                aliases: ["DUKURASAMADU"],
                hint: "D _ K _   R _ S _   M _ D _",
                rebus: [
                    { icon: "📖", sub: "BUKU", strike: "B", replace: "D" },
                    { symbol: "+" },
                    { icon: "🤴", sub: "RAJA", strike: "J", replace: "S" },
                    { symbol: "+" },
                    { icon: "🍯", sub: "MADU" }
                ]
            },
            {
                id: "h13",
                clue: "Teka-teki 3 Clue: Tukar huruf pada buku untuk aksi kejar-kejaran dua hewan!",
                answer: "KUCING BURU TIKUS",
                aliases: ["KUCINGBURUTIKUS"],
                hint: "K _ C _ N G   B _ R _   T _ K _ S",
                rebus: [
                    { icon: "🐱", sub: "KUCING" },
                    { symbol: "+" },
                    { icon: "📖", sub: "BUKU", strike: "K", replace: "R" },
                    { symbol: "+" },
                    { icon: "🐭", sub: "TIKUS" }
                ]
            },
            {
                id: "h14",
                clue: "Teka-teki 3 Clue: Ganti huruf akhir ular untuk kejadian alami di pepohonan!",
                answer: "ULAT MAKAN DAUN",
                aliases: ["ULATMAKANDAUN"],
                hint: "U L _ T   M _ K _ N   D _ _ N",
                rebus: [
                    { icon: "🐍", sub: "ULAR", strike: "R", replace: "T" },
                    { symbol: "+" },
                    { icon: "🍽️", sub: "MAKAN" },
                    { symbol: "+" },
                    { icon: "🌿", sub: "DAUN" }
                ]
            },
            {
                id: "h15",
                clue: "Teka-teki 3 Clue: Ubah huruf depan bel untuk istilah biologi penting di tubuh!",
                answer: "SEL DARAH MERAH",
                aliases: ["SELDARAHMERAH"],
                hint: "S _ L   D _ R _ H   M _ R _ H",
                rebus: [
                    { icon: "🔔", sub: "BEL", strike: "B", replace: "S" },
                    { symbol: "+" },
                    { icon: "🩸", sub: "DARAH" },
                    { symbol: "+" },
                    { icon: "🔴", sub: "MERAH" }
                ]
            }
        ],
        extreme: [
            {
                id: "x1",
                clue: "Formula Rebus Ekstrim: Tambahkan awalan huruf pada elang dan gabungkan keempat petunjuk!",
                answer: "KUCING BELANG SUKA IKAN",
                aliases: ["KUCINGBELANGSUKAIKAN"],
                hint: "K _ C _ N G   B _ L _ N G   S _ K _   I K _ N",
                rebus: [
                    { icon: "🐱", sub: "KUCING" },
                    { symbol: "+" },
                    { icon: "🦅", sub: "ELANG", prefix: "B" },
                    { symbol: "+" },
                    { icon: "👍", sub: "SUKA" },
                    { symbol: "+" },
                    { icon: "🐟", sub: "IKAN" }
                ]
            },
            {
                id: "x2",
                clue: "Formula Rebus Ekstrim: Gabungkan substitusi huruf dan penjumlahan awalan pada angsa!",
                answer: "KITA BANGSA CINTA DAMAI",
                aliases: ["KITABANGSACINTADAMAI"],
                hint: "K _ T _   B _ N G S _   C _ N T _   D _ M _ I",
                rebus: [
                    { icon: "🎀", sub: "PITA", strike: "P", replace: "K" },
                    { symbol: "+" },
                    { icon: "🦢", sub: "ANGSA", prefix: "B" },
                    { symbol: "+" },
                    { icon: "❤️", sub: "CINTA" },
                    { symbol: "+" },
                    { icon: "🕊️", sub: "DAMAI" }
                ]
            },
            {
                id: "x3",
                clue: "Formula Rebus Ekstrim: Selesaikan rantai makanan rimba dengan penjumlahan huruf!",
                answer: "SINGA MANGSA RUSA TUA",
                aliases: ["SINGAMANGSARUSATUA"],
                hint: "S _ N G _   M _ N G S _   R _ S _   T _ A",
                rebus: [
                    { icon: "🦁", sub: "SINGA" },
                    { symbol: "+" },
                    { icon: "🦢", sub: "ANGSA", prefix: "M" },
                    { symbol: "+" },
                    { icon: "🦌", sub: "RUSA" },
                    { symbol: "+" },
                    { icon: "👴", sub: "TUA" }
                ]
            },
            {
                id: "x4",
                clue: "Formula Rebus Ekstrim: Peristiwa fisika benda dingin jika berada di suhu ruang!",
                answer: "ES BATU CEPAT CAIR",
                aliases: ["ESBATUCEPATCAIR"],
                hint: "E S   B _ T _   C _ P _ T   C _ I R",
                rebus: [
                    { icon: "🧊", sub: "ES" },
                    { symbol: "+" },
                    { icon: "🪨", sub: "BATU" },
                    { symbol: "+" },
                    { icon: "⚡", sub: "CEPAT" },
                    { symbol: "+" },
                    { icon: "💧", sub: "AIR", prefix: "C" }
                ]
            },
            {
                id: "x5",
                clue: "Formula Rebus Ekstrim: Rangkaikan ketinggian lintasan makhluk bersayap!",
                answer: "BURUNG TERBANG ATAS AWAN",
                aliases: ["BURUNGTERBANGATASAWAN"],
                hint: "B _ R _ N G   T _ R B _ N G   A T _ S   A W _ N",
                rebus: [
                    { icon: "🐦", sub: "BURUNG" },
                    { symbol: "+" },
                    { icon: "✈️", sub: "TERBANG" },
                    { symbol: "+" },
                    { icon: "🎒", sub: "TAS", prefix: "A" },
                    { symbol: "+" },
                    { icon: "☁️", sub: "AWAN" }
                ]
            },
            {
                id: "x6",
                clue: "Formula Rebus Ekstrim: Kurangi huruf depan kata makan untuk meramal cuaca!",
                answer: "AKAN TURUN HUJAN MALAM",
                aliases: ["AKANTURUNHUJANMALAM"],
                hint: "A K _ N   T _ R _ N   H _ J _ N   M _ L _ M",
                rebus: [
                    { icon: "🍽️", sub: "MAKAN", strike: "M" },
                    { symbol: "+" },
                    { icon: "⬇️", sub: "TURUN" },
                    { symbol: "+" },
                    { icon: "🌧️", sub: "HUJAN" },
                    { symbol: "+" },
                    { icon: "🌃", sub: "MALAM" }
                ]
            },
            {
                id: "x7",
                clue: "Formula Rebus Ekstrim: Tambahkan huruf L pada elang untuk acara penawaran karya seni!",
                answer: "LELANG LUKISAN ISTANA RAJA",
                aliases: ["LELANGLUKISANISTANARAJA"],
                hint: "L _ L _ N G   L _ K _ S _ N   I S T _ N _   R _ J _",
                rebus: [
                    { icon: "🦅", sub: "ELANG", prefix: "L" },
                    { symbol: "+" },
                    { icon: "🖼️", sub: "LUKISAN" },
                    { symbol: "+" },
                    { icon: "🏰", sub: "ISTANA" },
                    { symbol: "+" },
                    { icon: "🤴", sub: "RAJA" }
                ]
            },
            {
                id: "x8",
                clue: "Formula Rebus Ekstrim: Tambah dan ganti huruf awal untuk kebiasaan hewan ternak!",
                answer: "SAPI MAKAN DAUN MUDA",
                aliases: ["SAPIMAKANDAUNMUDA"],
                hint: "S _ P _   M _ K _ N   D _ U N   M _ D _",
                rebus: [
                    { icon: "🔥", sub: "API", prefix: "S" },
                    { symbol: "+" },
                    { icon: "🍽️", sub: "MAKAN" },
                    { symbol: "+" },
                    { icon: "🌿", sub: "DAUN" },
                    { symbol: "+" },
                    { icon: "🐴", sub: "KUDA", strike: "K", replace: "M" }
                ]
            },
            {
                id: "x9",
                clue: "Formula Rebus Ekstrim: Gunakan operasi huruf pada keempat gambar peralatan rumah!",
                answer: "TATA SELANG AIR RAPI",
                aliases: ["TATASELANGAIRRAPI"],
                hint: "T _ T _   S _ L _ N G   A _ R   R _ P _",
                rebus: [
                    { icon: "👁️", sub: "MATA", strike: "M", replace: "T" },
                    { symbol: "+" },
                    { icon: "🦅", sub: "ELANG", prefix: "S" },
                    { symbol: "+" },
                    { icon: "💧", sub: "AIR" },
                    { symbol: "+" },
                    { icon: "🐄", sub: "SAPI", strike: "S", replace: "R" }
                ]
            },
            {
                id: "x10",
                clue: "Formula Rebus Ekstrim: Gabungkan awalan TA pada jam dan substitusi huruf pada kuda!",
                answer: "PISAU TAJAM KOKI MUDA",
                aliases: ["PISAUTAJAMKOKIMUDA"],
                hint: "P _ S _ U   T _ J _ M   K _ K _   M _ D _",
                rebus: [
                    { icon: "🔪", sub: "PISAU" },
                    { symbol: "+" },
                    { icon: "⏰", sub: "JAM", prefix: "TA" },
                    { symbol: "+" },
                    { icon: "👨‍🍳", sub: "KOKI" },
                    { symbol: "+" },
                    { icon: "🐴", sub: "KUDA", strike: "K", replace: "M" }
                ]
            },
            {
                id: "x11",
                clue: "Formula Rebus Ekstrim: Apit gambar es dengan awalan dan akhiran huruf untuk kalimat lengkap!",
                answer: "PESAN BUKU BARU KITA",
                aliases: ["PESANBUKUBARUKITA"],
                hint: "P _ S _ N   B _ K _   B _ R _   K _ T _",
                rebus: [
                    { icon: "🧊", sub: "ES", prefix: "P", suffix: "AN" },
                    { symbol: "+" },
                    { icon: "📖", sub: "BUKU" },
                    { symbol: "+" },
                    { icon: "🪨", sub: "BATU", strike: "T", replace: "R" },
                    { symbol: "+" },
                    { icon: "🎀", sub: "PITA", strike: "P", replace: "K" }
                ]
            },
            {
                id: "x12",
                clue: "Formula Rebus Ekstrim: Gabungkan huruf J pada elang untuk suasana senja!",
                answer: "JELANG MALAM TURUN HUJAN",
                aliases: ["JELANGMALAMTURUNHUJAN"],
                hint: "J _ L _ N G   M _ L _ M   T _ R _ N   H _ J _ N",
                rebus: [
                    { icon: "🦅", sub: "ELANG", prefix: "J" },
                    { symbol: "+" },
                    { icon: "🌃", sub: "MALAM" },
                    { symbol: "+" },
                    { icon: "⬇️", sub: "TURUN" },
                    { symbol: "+" },
                    { icon: "🌧️", sub: "HUJAN" }
                ]
            },
            {
                id: "x13",
                clue: "Formula Rebus Ekstrim: Bentuk kata tempat pemukiman pesisir dari huruf D + Es + A!",
                answer: "DESA DAMAI LAUT BIRU",
                aliases: ["DESADAMAILAUTBIRU"],
                hint: "D _ S _   D _ M _ I   L _ U T   B _ R _",
                rebus: [
                    { icon: "🧊", sub: "ES", prefix: "D", suffix: "A" },
                    { symbol: "+" },
                    { icon: "🕊️", sub: "DAMAI" },
                    { symbol: "+" },
                    { icon: "🌊", sub: "LAUT" },
                    { symbol: "+" },
                    { icon: "🔵", sub: "BIRU" }
                ]
            },
            {
                id: "x14",
                clue: "Formula Rebus Ekstrim: Selesaikan apitan huruf pada es dan substitusi pada raja!",
                answer: "SURAT RESMI KOTA RAYA",
                aliases: ["SURATRESMIKOTARAYA"],
                hint: "S _ R _ T   R _ S M _   K _ T _   R _ Y _",
                rebus: [
                    { icon: "✉️", sub: "SURAT" },
                    { symbol: "+" },
                    { icon: "🧊", sub: "ES", prefix: "R", suffix: "MI" },
                    { symbol: "+" },
                    { icon: "🏙️", sub: "KOTA" },
                    { symbol: "+" },
                    { icon: "🤴", sub: "RAJA", strike: "J", replace: "Y" }
                ]
            },
            {
                id: "x15",
                clue: "Formula Rebus Ekstrim: Tambahkan awalan PER pada mata untuk perhiasan berharga!",
                answer: "PERMATA BIRU MAHKOTA RAJA",
                aliases: ["PERMATABIRUMAHKOTARAJA"],
                hint: "P _ R M _ T _   B _ R _   M _ H K _ T _   R _ J _",
                rebus: [
                    { icon: "👁️", sub: "MATA", prefix: "PER" },
                    { symbol: "+" },
                    { icon: "🔵", sub: "BIRU" },
                    { symbol: "+" },
                    { icon: "👑", sub: "MAHKOTA" },
                    { symbol: "+" },
                    { icon: "🤴", sub: "RAJA" }
                ]
            }
        ]
    };

    // Randomized Daily Quiz Pool (21 Soal Kaya Pilihan untuk 7 Soal per Sesi)
    const DAILY_QUIZ_RAW = [
        {
            question: "Apa makna dari kata 'Cendekia' dalam Bahasa Indonesia?",
            correctAnswer: "Tajam pikiran, cerdas & lekas mengerti",
            distractors: ["Kaya raya dan berharta melimpah", "Keturunan bangsawan kerajaan", "Ahli bela diri silat tradisional"],
            explanation: "'Cendekia' berarti cerdas, lekas mengerti, terpelajar, dan tajam pikirannya."
        },
        {
            question: "What is the primary English synonym of 'LUMINOUS'?",
            correctAnswer: "Shining or glowing brightly",
            distractors: ["Extremely cold and frozen", "Dark and gloomy", "Heavy and unbreakable"],
            explanation: "'Luminous' describes something that gives off light or glows with intense radiance."
        },
        {
            question: "Lengkapilah peribahasa: 'Air beriak tanda ...'",
            correctAnswer: "Tak dalam",
            distractors: ["Ada buaya", "Banjir besar", "Arus deras"],
            explanation: "'Air beriak tanda tak dalam' bermakna orang yang banyak bicara biasanya kurang ilmunya."
        },
        {
            question: "Choose the correct antonym for the English word 'VALIANT':",
            correctAnswer: "Cowardly",
            distractors: ["Heroic", "Confident", "Determined"],
            explanation: "'Valiant' means brave or courageous; its direct opposite is 'cowardly'."
        },
        {
            question: "Manakah penulisan kata baku yang tepat dalam Bahasa Indonesia?",
            correctAnswer: "Praktik",
            distractors: ["Praktek", "Praktekan", "Peraktek"],
            explanation: "Bentuk baku yang tepat menurut KBBI adalah 'Praktik' (diserap dari bahasa Belanda 'praktijk')."
        },
        {
            question: "Kata 'Arunika' dalam Bahasa Indonesia memiliki arti:",
            correctAnswer: "Cahaya matahari yang terbit di pagi hari",
            distractors: ["Bunga melati yang layu di musim kemarau", "Tetesan embun di dedaunan malam", "Angin kencang sebelum turun hujan"],
            explanation: "'Arunika' adalah kosa kata puitis Indonesia yang berarti cahaya matahari pagi saat fajar menyingsing."
        },
        {
            question: "What is the meaning of the English word 'METICULOUS'?",
            correctAnswer: "Showing great attention to detail and very careful",
            distractors: ["Moving very fast and carelessly", "Being friendly to everyone", "Lacking energy and motivation"],
            explanation: "'Meticulous' means taking extreme care about minute details."
        },
        {
            question: "Lengkapilah peribahasa: 'Tong kosong nyaring ...'",
            correctAnswer: "Bunyinya",
            distractors: ["Bentuknya", "Warnanya", "Isinya"],
            explanation: "'Tong kosong nyaring bunyinya' bermakna orang yang sombong dan banyak cakap biasanya tidak berilmu."
        },
        {
            question: "Manakah kata di bawah ini yang merupakan antonim dari 'ALTRUISME'?",
            correctAnswer: "Egoisme",
            distractors: ["Optimisme", "Idealisme", "Heroisme"],
            explanation: "'Altruisme' adalah sifat mementingkan orang lain, antonimnya adalah 'Egoisme'."
        },
        {
            question: "Choose the English synonym for the word 'RESILIENT':",
            correctAnswer: "Able to recover quickly from difficulties",
            distractors: ["Easily broken or destroyed", "Slow and clumsy", "Unwilling to change"],
            explanation: "'Resilient' means strong, healthy, or able to bounce back after misfortune."
        },
        {
            question: "Kata 'Renjana' dalam Bahasa Indonesia berarti:",
            correctAnswer: "Rasa rindu atau cinta kasih yang mendalam",
            distractors: ["Rasa dendam yang belum terbalas", "Rasa lapar di tengah perjalanan", "Rasa kantuk yang tak tertahankan"],
            explanation: "'Renjana' bermakna rasa hati yang kuat (seperti rindu, cinta kasih, atau hasrat yang mendalam)."
        },
        {
            question: "Manakah penulisan kata serapan yang baku menurut KBBI?",
            correctAnswer: "Apotek",
            distractors: ["Apotik", "Apotik-an", "Apoteke"],
            explanation: "Bentuk baku yang sesuai dengan KBBI adalah 'Apotek', bukan 'Apotik'."
        },
        {
            question: "What does the English idiom 'A piece of cake' mean?",
            correctAnswer: "Something very easy to do",
            distractors: ["A delicious dessert to eat", "A very difficult task", "A dangerous situation"],
            explanation: "'A piece of cake' is an idiom meaning something that is remarkably simple or easy."
        },
        {
            question: "Lengkapilah peribahasa: 'Berat sama dipikul, ringan sama ...'",
            correctAnswer: "Dijinjing",
            distractors: ["Dibawa", "Dibuang", "Dihitung"],
            explanation: "'Berat sama dipikul, ringan sama dijinjing' bermakna seia sekata, bersama-sama dalam suka dan duka."
        },
        {
            question: "Arti kata 'Sandyakala' dalam khazanah bahasa Indonesia adalah:",
            correctAnswer: "Cahaya merah di langit saat senja menjelang malam",
            distractors: ["Kabut tebal di puncak gunung", "Bintang kejora di fajar hari", "Hujan rintik di tengah terik mentari"],
            explanation: "'Sandyakala' berarti lembayung senja atau cahaya kemerahan di ufuk barat saat matahari terbenam."
        },
        {
            question: "Choose the antonym of the English word 'TRANSIENT':",
            correctAnswer: "Permanent",
            distractors: ["Temporary", "Brief", "Passing"],
            explanation: "'Transient' means lasting only for a short time. Its opposite is 'Permanent'."
        },
        {
            question: "Manakah kata dasar baku yang tepat menurut pedoman EBI?",
            correctAnswer: "Antre",
            distractors: ["Antri", "Antrian", "Ngantri"],
            explanation: "Bentuk kata dasar baku menurut KBBI adalah 'Antre' (bukan antri)."
        },
        {
            question: "Dalam Bahasa Inggris, kata 'PERSEVERANCE' bermakna:",
            correctAnswer: "Kegigihan untuk terus berusaha walau menghadapi kesulitan",
            distractors: ["Kemampuan menghafal sesuatu dengan cepat", "Sikap ragu-ragu dalam mengambil keputusan", "Perilaku boros menggunakan sumber daya"],
            explanation: "'Perseverance' adalah kegigihan, ketabahan, dan ketekunan untuk terus maju meski ada rintangan."
        },
        {
            question: "Lengkapilah peribahasa: 'Sekali merengkuh dayung, dua tiga pulau ...'",
            correctAnswer: "Terlampaui",
            distractors: ["Tenggelam", "Terlewati", "Terbangun"],
            explanation: "'Sekali merengkuh dayung, dua tiga pulau terlampaui' bermakna sekali melakukan pekerjaan, beberapa maksud tercapai."
        },
        {
            question: "Arti kata 'Pancawarna' adalah:",
            correctAnswer: "Terdiri atas lima aneka ragam warna",
            distractors: ["Hanya memiliki satu corak warna", "Warna yang memudar terkena cahaya", "Warna hitam kelam tanpa gradasi"],
            explanation: "'Panca' berarti lima, sehingga 'Pancawarna' bermakna lima warna atau beraneka ragam warna."
        },
        {
            question: "What is the synonym of 'CANDID' in English?",
            correctAnswer: "Frank, honest, and straightforward",
            distractors: ["Secretive and deceptive", "Extremely rude and hostile", "Complicated and puzzling"],
            explanation: "'Candid' means truthful and straightforward, expressing feelings openly."
        }
    ];

    const AVATAR_LIST = [
        { id: "avatar-cyber", icon: "🧑‍💻", label: "Cyber" },
        { id: "avatar-explorer", icon: "👩‍🚀", label: "Explorer" },
        { id: "avatar-wizard", icon: "🧙‍♂️", label: "Wizard" },
        { id: "avatar-detective", icon: "🕵️", label: "Detective" },
        { id: "avatar-robot", icon: "🤖", label: "Robot" },
        { id: "avatar-ninja", icon: "🥷", label: "Ninja" },
        { id: "avatar-scholar", icon: "🎓", label: "Scholar" },
        { id: "avatar-phoenix", icon: "🦅", label: "Phoenix" }
    ];

    // ==========================================
    // 6. LOCALSTORAGE PERSISTENT STATE
    // ==========================================
    const STORAGE_KEY = 'VOCAB_ARCADE_PROD_CLEAN_V5';

    const defaultState = {
        playerName: 'Cendekia',
        avatar: '🧑‍💻',
        title: 'Penjelajah Kata',
        hasVisited: false,
        gems: 100,
        wordsFoundTotal: 0,
        bonusWordsFound: [],
        idCompletedLevels: [],
        enCompletedLevels: [],
        unlockedBackgroundsId: [1],
        unlockedBackgroundsEn: [1],
        activeScenicTheme: "", // empty defaults to sleek dark blue & black
        tebakDiffIndices: { easy: 0, normal: 0, hard: 0, extreme: 0 },
        chestClaimTier: 0,
        lastOnlineClaim: Date.now(),
        playSessionElapsedSec: 0,
        lastPlayTickAt: Date.now(),
        breakLockUntil: 0,
        lastDailyQuizCompleted: 0,
        discoveredWordsId: [],
        discoveredWordsEn: []
    };

    let state = Object.assign({}, defaultState);

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                state = Object.assign({}, defaultState, JSON.parse(raw));
            }
        } catch (e) {
            console.error('Error loading state:', e);
        }

        // Automatic first-time visitor check for existing versus new players
        if (state.hasVisited === undefined) {
            state.hasVisited = Boolean(state.wordsFoundTotal > 0 || (state.idCompletedLevels && state.idCompletedLevels.length > 0) || (state.enCompletedLevels && state.enCompletedLevels.length > 0));
        }

        if (state.chestClaimTier === undefined || isNaN(state.chestClaimTier)) {
            state.chestClaimTier = 0;
        }
        if (!state.lastOnlineClaim || isNaN(state.lastOnlineClaim)) {
            state.lastOnlineClaim = Date.now();
        }
        if (state.playSessionElapsedSec === undefined || isNaN(state.playSessionElapsedSec) || state.playSessionElapsedSec < 0) {
            state.playSessionElapsedSec = 0;
        }
        if (!state.lastPlayTickAt || isNaN(state.lastPlayTickAt)) {
            state.lastPlayTickAt = Date.now();
        }
        if (!state.breakLockUntil || isNaN(state.breakLockUntil)) {
            state.breakLockUntil = 0;
        }

        // Check mandatory break lock & 30-min offline reset
        const now = Date.now();
        if (state.breakLockUntil > 0 && now >= state.breakLockUntil) {
            state.breakLockUntil = 0;
            state.playSessionElapsedSec = 0;
            state.lastPlayTickAt = now;
        } else if (state.breakLockUntil === 0 && (now - state.lastPlayTickAt) >= (30 * 60 * 1000)) {
            // Player took at least a 30-minute break while away
            state.playSessionElapsedSec = 0;
            state.lastPlayTickAt = now;
        }

        // Sanitize corrupted avatar or text from previous session
        if (!state.avatar || state.avatar.includes('â') || state.avatar.includes('ð') || state.avatar.includes('Ã') || state.avatar.length > 8) {
            state.avatar = '🧑‍💻';
        }
        if (!state.playerName || state.playerName.includes('â') || state.playerName.includes('ð') || state.playerName.includes('Ã')) {
            state.playerName = 'Cendekia';
        }
        if (!state.title || state.title.includes('â') || state.title.includes('ð') || state.title.includes('Ã')) {
            state.title = 'Penjelajah Kata';
        }
    }

    function saveState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            updateHeaderUI();
        } catch (e) {
            console.error('Error saving state:', e);
        }
    }

    // ==========================================
    // 7. SMOOTH ANIMATED GEMS COUNT-UP HELPER (gems-bump & gems-pulse)
    // ==========================================
    let currentDisplayedGems = 100;

    function addGems(amount) {
        if (amount <= 0) return;
        const target = state.gems + amount;
        state.gems = target;
        Sound.playGemCollect();

        // Animate count-up smoothly and trigger bump & pulse animation
        const containers = [
            document.getElementById('gems-badge-container'),
            document.getElementById('game-gems-badge-container')
        ];

        containers.forEach(container => {
            if (container) {
                container.classList.remove('gems-bump', 'gems-pulse');
                void container.offsetWidth; // trigger reflow
                container.classList.add('gems-bump', 'gems-pulse');
                setTimeout(() => {
                    container.classList.remove('gems-bump', 'gems-pulse');
                }, 700);
            }
        });

        const headerCounter = document.getElementById('header-gems-count');
        const gameCounter = document.getElementById('game-gems-count');

        const duration = 700; // ms
        const startVal = currentDisplayedGems;
        const startTime = performance.now();

        function step(timestamp) {
            const progress = Math.min((timestamp - startTime) / duration, 1);
            const easeOut = 1 - Math.pow(1 - progress, 3);
            currentDisplayedGems = Math.floor(startVal + (target - startVal) * easeOut);
            if (headerCounter) headerCounter.textContent = currentDisplayedGems;
            if (gameCounter) gameCounter.textContent = currentDisplayedGems;

            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                currentDisplayedGems = target;
                if (headerCounter) headerCounter.textContent = target;
                if (gameCounter) gameCounter.textContent = target;
            }
        }
        requestAnimationFrame(step);
        saveState();
    }

    function spendGems(amount) {
        if (state.gems < amount) return false;
        state.gems -= amount;
        currentDisplayedGems = state.gems;
        const headerCounter = document.getElementById('header-gems-count');
        const gameCounter = document.getElementById('game-gems-count');
        if (headerCounter) headerCounter.textContent = state.gems;
        if (gameCounter) gameCounter.textContent = state.gems;
        saveState();
        return true;
    }

    // ==========================================
    // 8. RUNTIME ACTIVE VARIABLES
    // ==========================================
    let currentLanguage = 'id';
    let currentLevelNumber = 1;
    let activeLevelData = null;
    let revealedWords = new Set();
    let selectedLetters = [];
    let isConnecting = false;
    let isDragging = false;
    let dragStartPos = null;
    let letterNodes = [];
    let activePopupTimeout = null;
    let speedrunTimerInterval = null;
    let speedrunTimeLeft = 60;
    let speedrunScore = 0;
    let speedrunGems = 0;
    let activeArchiveTab = 'id';
    let currentTebakDiff = 'easy';

    const views = {
        lobby: document.getElementById('view-lobby'),
        selector: document.getElementById('view-selector'),
        game: document.getElementById('view-game'),
        speedrun: document.getElementById('view-speedrun'),
        tebakGambar: document.getElementById('view-tebak-gambar'),
        dailyQuiz: document.getElementById('view-daily-quiz'),
        archive: document.getElementById('view-archive'),
        certificates: document.getElementById('view-certificates'),
        gudangKata: document.getElementById('view-gudang-kata')
    };

    function switchView(key) {
        const isAlreadyActive = views[key] && views[key].classList.contains('active');
        Sound.playSelect();
        if (typeof deactivateHammer === 'function') deactivateHammer();
        if (key !== 'speedrun' && typeof speedrunTimerInterval !== 'undefined' && speedrunTimerInterval) {
            clearInterval(speedrunTimerInterval);
            speedrunTimerInterval = null;
        }
        Object.keys(views).forEach(k => {
            if (views[k]) views[k].classList.remove('active');
        });
        if (views[key]) views[key].classList.add('active');
        updateHeaderUI();
        if (!isAlreadyActive) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    function updateHeaderUI() {
        currentDisplayedGems = state.gems;
        const gemsEl = document.getElementById('header-gems-count');
        const gameGemsEl = document.getElementById('game-gems-count');
        if (gemsEl) gemsEl.textContent = state.gems;
        if (gameGemsEl) gameGemsEl.textContent = state.gems;

        document.getElementById('header-avatar-icon').textContent = state.avatar;
        document.getElementById('header-profile-name').textContent = state.playerName;
        document.getElementById('header-profile-title').textContent = state.title;

        const statWords = document.getElementById('lobby-stat-words');
        const statIdLvl = document.getElementById('lobby-stat-id-lvl');
        const statEnLvl = document.getElementById('lobby-stat-en-lvl');
        const statTotal = document.getElementById('lobby-stat-total-solved');

        if (statWords) statWords.textContent = state.wordsFoundTotal;
        if (statIdLvl) statIdLvl.textContent = `${state.idCompletedLevels.length} / 100`;
        if (statEnLvl) statEnLvl.textContent = `${state.enCompletedLevels.length} / 100`;
        if (statTotal) {
            const pct = Math.round(((state.idCompletedLevels.length + state.enCompletedLevels.length) / 200) * 100);
            statTotal.textContent = `${pct}%`;
        }

        document.body.className = state.activeScenicTheme || '';
        if (typeof updateDailyQuizCardLobbyTimer === 'function') {
            updateDailyQuizCardLobbyTimer();
        }
    }

    // ==========================================
    // 9. AMBIENT PARTICLES & CELEBRATION FIREWORKS
    // ==========================================
    function initAmbientParticles() {
        const canvas = document.getElementById('bg-particles-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });

        const particles = [];
        const count = 35;

        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.35,
                vy: (Math.random() - 0.5) * 0.35,
                radius: Math.random() * 2 + 1,
                color: i % 2 === 0 ? 'rgba(0, 242, 254, ' : 'rgba(56, 189, 248, '
            });
        }

        function render() {
            ctx.clearRect(0, 0, width, height);
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;

                if (p.x < 0) p.x = width;
                if (p.x > width) p.x = 0;
                if (p.y < 0) p.y = height;
                if (p.y > height) p.y = 0;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fillStyle = p.color + '0.5)';
                ctx.fill();

                for (let j = i + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const dx = p.x - p2.x;
                    const dy = p.y - p2.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 100) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.strokeStyle = `rgba(0, 242, 254, ${0.12 * (1 - dist / 100)})`;
                        ctx.lineWidth = 0.8;
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(render);
        }
        render();
    }

    let fireworksAnim = null;
    function triggerFireworks() {
        const canvas = document.getElementById('fireworks-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const width = canvas.width = window.innerWidth;
        const height = canvas.height = window.innerHeight;
        Sound.playGrandFanfare();

        const fireworkParticles = [];
        const colors = ['#00f2fe', '#ff007f', '#ffd700', '#10b981', '#38bdf8', '#ffffff'];

        for (let i = 0; i < 180; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 8 + 2;
            fireworkParticles.push({
                x: width / 2 + (Math.random() - 0.5) * 200,
                y: height / 2.5 + (Math.random() - 0.5) * 150,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                alpha: 1,
                decay: Math.random() * 0.015 + 0.008,
                color: colors[Math.floor(Math.random() * colors.length)],
                size: Math.random() * 4 + 2
            });
        }

        cancelAnimationFrame(fireworksAnim);
        function loop() {
            ctx.clearRect(0, 0, width, height);
            let alive = false;
            for (let i = 0; i < fireworkParticles.length; i++) {
                const p = fireworkParticles[i];
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.08;
                p.alpha -= p.decay;

                if (p.alpha > 0) {
                    alive = true;
                    ctx.save();
                    ctx.globalAlpha = p.alpha;
                    ctx.fillStyle = p.color;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                }
            }
            if (alive) {
                fireworksAnim = requestAnimationFrame(loop);
            } else {
                ctx.clearRect(0, 0, width, height);
            }
        }
        loop();
    }

    // ==========================================
    // 10. ONLINE TIME REWARD CHEST (MAX 5 STAGES) & 2-HOUR PLAY LIMIT
    // ==========================================
    const CHEST_TIERS = [
        { minutes: 5,  gems: 30 },
        { minutes: 10, gems: 50 },
        { minutes: 20, gems: 75 },
        { minutes: 30, gems: 100 },
        { minutes: 60, gems: 150 }
    ];

    function getChestTierConfig(tierIndex) {
        const idx = Math.max(0, parseInt(tierIndex, 10) || 0);
        if (idx >= CHEST_TIERS.length) {
            return {
                completedAll: true,
                tierNumber: CHEST_TIERS.length,
                minutes: CHEST_TIERS[CHEST_TIERS.length - 1].minutes,
                gems: CHEST_TIERS[CHEST_TIERS.length - 1].gems
            };
        }
        return {
            completedAll: false,
            tierNumber: idx + 1,
            minutes: CHEST_TIERS[idx].minutes,
            gems: CHEST_TIERS[idx].gems
        };
    }

    function initOnlineRewardTimer() {
        const timerDisplay = document.getElementById('chest-timer-display');
        const claimBtn = document.getElementById('btn-claim-chest');
        const statusText = document.getElementById('chest-status-text');

        function checkChest() {
            if (!timerDisplay || !claimBtn) return;
            const currentTier = getChestTierConfig(state.chestClaimTier || 0);

            if (currentTier.completedAll) {
                timerDisplay.textContent = 'SELESAI!';
                timerDisplay.style.color = 'var(--neon-emerald)';
                claimBtn.disabled = true;
                claimBtn.textContent = '5/5 Selesai ✓';
                if (statusText) {
                    statusText.textContent = 'Selamat! Semua 5 tahap Peti Hadiah Waktu Bermain sudah diklaim!';
                }
                if (typeof updateDailyQuizCardLobbyTimer === 'function') {
                    updateDailyQuizCardLobbyTimer();
                }
                return;
            }

            const claimIntervalSec = currentTier.minutes * 60;
            const elapsed = Math.floor((Date.now() - (state.lastOnlineClaim || Date.now())) / 1000);
            const remaining = Math.max(0, claimIntervalSec - elapsed);

            if (remaining === 0) {
                timerDisplay.textContent = 'SIAP KLAIM!';
                timerDisplay.style.color = 'var(--neon-emerald)';
                claimBtn.disabled = false;
                claimBtn.textContent = `Klaim +${currentTier.gems} 💎`;
                if (statusText) {
                    statusText.textContent = `Hadiah ke-${currentTier.tierNumber}/5 (+${currentTier.gems} Gems) siap diambil! Klik tombol untuk mengklaim.`;
                }
            } else {
                if (remaining >= 3600) {
                    const hours = Math.floor(remaining / 3600);
                    const mins = String(Math.floor((remaining % 3600) / 60)).padStart(2, '0');
                    const secs = String(remaining % 60).padStart(2, '0');
                    timerDisplay.textContent = `${hours}:${mins}:${secs}`;
                } else {
                    const mins = String(Math.floor(remaining / 60)).padStart(2, '0');
                    const secs = String(remaining % 60).padStart(2, '0');
                    timerDisplay.textContent = `${mins}:${secs}`;
                }
                timerDisplay.style.color = 'var(--neon-gold)';
                claimBtn.disabled = true;
                claimBtn.textContent = `+${currentTier.gems} 💎 (${currentTier.minutes}m)`;
                if (statusText) {
                    statusText.textContent = `Hadiah ke-${currentTier.tierNumber}/5: Main selama ${currentTier.minutes} menit untuk mendapatkan +${currentTier.gems} Gems!`;
                }
            }
            if (typeof updateDailyQuizCardLobbyTimer === 'function') {
                updateDailyQuizCardLobbyTimer();
            }
        }

        claimBtn.addEventListener('click', () => {
            const currentTier = getChestTierConfig(state.chestClaimTier || 0);
            if (currentTier.completedAll) return;

            const claimedGems = currentTier.gems;
            const claimedTierNum = currentTier.tierNumber;

            state.lastOnlineClaim = Date.now();
            state.chestClaimTier = (state.chestClaimTier || 0) + 1;
            addGems(claimedGems);
            saveState();
            checkChest();

            const nextTier = getChestTierConfig(state.chestClaimTier);
            if (nextTier.completedAll) {
                CustomUI.alert(
                    `Selamat! Kamu berhasil mengklaim Hadiah ke-${claimedTierNum} sebesar +${claimedGems} Gems! 🎉\n\n🏆 Semua 5 tahap Peti Hadiah Waktu Bermain telah selesai diklaim!`,
                    'Semua Hadiah Peti Selesai!',
                    '🎁🏆'
                );
            } else {
                CustomUI.alert(
                    `Selamat! Kamu berhasil mengklaim Hadiah ke-${claimedTierNum}/5 sebesar +${claimedGems} Gems! 🎉\n\n🎁 Hadiah Berikutnya (Hadiah ke-${nextTier.tierNumber}/5):\nMain selama ${nextTier.minutes} menit untuk mendapatkan +${nextTier.gems} Gems!`,
                    'Peti Hadiah Waktu Bermain',
                    '🎁✨'
                );
            }
        });

        setInterval(checkChest, 1000);
        checkChest();
    }

    const PLAY_LIMIT_SECONDS = 2 * 60 * 60; // 120 menit (2 jam nonstop)
    const BREAK_DURATION_MS = 30 * 60 * 1000; // 30 menit istirahat

    function isBreakLocked() {
        return Boolean(state.breakLockUntil && state.breakLockUntil > Date.now());
    }

    function initPlaytimeLimitSystem() {
        const banner = document.getElementById('play-limit-banner');
        const timerDisplay = document.getElementById('play-limit-timer-display');
        const statusText = document.getElementById('play-limit-status-text');
        const badge = document.getElementById('play-limit-badge');
        const lockOverlay = document.getElementById('break-lock-overlay');
        const lockCountdown = document.getElementById('break-lock-countdown');
        const lockProgressFill = document.getElementById('break-lock-progress-fill');

        let saveTickCounter = 0;

        function formatHMS(totalSec) {
            const s = Math.max(0, Math.floor(totalSec));
            const h = String(Math.floor(s / 3600)).padStart(2, '0');
            const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
            const sec = String(s % 60).padStart(2, '0');
            return `${h}:${m}:${sec}`;
        }

        function activateBreakLock(justTriggered) {
            if (!state.breakLockUntil || state.breakLockUntil <= Date.now()) {
                state.breakLockUntil = Date.now() + BREAK_DURATION_MS;
            }
            state.playSessionElapsedSec = PLAY_LIMIT_SECONDS;
            state.lastPlayTickAt = Date.now();
            saveState();

            if (typeof speedrunTimerInterval !== 'undefined' && speedrunTimerInterval) {
                clearInterval(speedrunTimerInterval);
                speedrunTimerInterval = null;
            }
            if (document.activeElement && typeof document.activeElement.blur === 'function') {
                document.activeElement.blur();
            }
            ['custom-modal-overlay', 'modal-profile', 'modal-tutorial'].forEach(id => {
                const m = document.getElementById(id);
                if (m) m.classList.remove('show');
            });

            if (lockOverlay) lockOverlay.classList.add('active');
            if (justTriggered) {
                Sound.playError();
            }
        }

        function renderBreakLockUI() {
            const remMs = Math.max(0, state.breakLockUntil - Date.now());
            const remSec = Math.ceil(remMs / 1000);
            const mins = String(Math.floor(remSec / 60)).padStart(2, '0');
            const secs = String(remSec % 60).padStart(2, '0');
            if (lockCountdown) lockCountdown.textContent = `${mins}:${secs}`;
            if (lockProgressFill) {
                const pct = Math.max(0, Math.min(100, (remMs / BREAK_DURATION_MS) * 100));
                lockProgressFill.style.width = `${pct}%`;
            }
            if (timerDisplay) timerDisplay.textContent = `${mins}:${secs}`;
            if (badge) badge.textContent = 'ISTIRAHAT';
            if (statusText) statusText.textContent = `Web dikunci sementara! Tunggu ${mins}:${secs} untuk bermain lagi.`;
            if (banner) banner.classList.add('urgent');
        }

        function updatePlayLimit(isTick) {
            if (isBreakLocked()) {
                if (lockOverlay && !lockOverlay.classList.contains('active')) {
                    activateBreakLock(false);
                }
                renderBreakLockUI();
                return;
            }

            // If lock had expired
            if (state.breakLockUntil > 0 && Date.now() >= state.breakLockUntil) {
                state.breakLockUntil = 0;
                state.playSessionElapsedSec = 0;
                state.lastPlayTickAt = Date.now();
                if (lockOverlay) lockOverlay.classList.remove('active');
                saveState();
                CustomUI.alert(
                    'Waktu istirahat 30 menit telah selesai! Selamat bermain kembali dengan semangat baru!',
                    'Istirahat Selesai',
                    '✨'
                );
            } else if (lockOverlay) {
                lockOverlay.classList.remove('active');
            }

            if (isTick) {
                state.playSessionElapsedSec = Math.min(PLAY_LIMIT_SECONDS, (state.playSessionElapsedSec || 0) + 1);
                state.lastPlayTickAt = Date.now();
                saveTickCounter++;
                if (saveTickCounter >= 5) {
                    saveTickCounter = 0;
                    saveState();
                }
            }

            const remSec = Math.max(0, PLAY_LIMIT_SECONDS - (state.playSessionElapsedSec || 0));
            if (timerDisplay) timerDisplay.textContent = formatHMS(remSec);

            if (remSec <= 0) {
                activateBreakLock(true);
                renderBreakLockUI();
                return;
            }

            if (remSec <= 15 * 60) {
                if (badge) badge.textContent = 'SEGERA ISTIRAHAT';
                if (statusText) statusText.textContent = 'Kurang dari 15 menit lagi sebelum istirahat wajib 30 menit!';
                if (banner) banner.classList.add('urgent');
            } else {
                if (badge) badge.textContent = 'AKTIF';
                if (statusText) statusText.textContent = 'Sisa waktu bermain sebelum istirahat wajib 30 menit.';
                if (banner) banner.classList.remove('urgent');
            }
        }

        window.addEventListener('beforeunload', () => {
            state.lastPlayTickAt = Date.now();
            saveState();
        });

        updatePlayLimit(false);
        setInterval(() => updatePlayLimit(true), 1000);
    }

    // ==========================================
    // 11. LEVEL SELECTOR ENGINE (CLEAN LABELS)
    // ==========================================
    function renderLevelSelector() {
        const container = document.getElementById('level-grid-container');
        container.innerHTML = '';
        const completedList = currentLanguage === 'id' ? state.idCompletedLevels : state.enCompletedLevels;

        for (let i = 1; i <= 100; i++) {
            const tile = document.createElement('div');
            tile.className = 'level-tile';
            tile.textContent = i;

            const isDone = completedList.includes(i);
            const isUnlocked = i === 1 || completedList.includes(i - 1) || isDone;

            if (isDone) {
                tile.classList.add('completed');
            } else if (!isUnlocked) {
                tile.classList.add('locked');
            } else {
                tile.classList.add('current');
            }

            tile.addEventListener('click', () => {
                if (!isUnlocked) {
                    Sound.playError();
                    CustomUI.toast(`Level ${i} masih terkunci! Selesaikan level sebelumnya.`, 'error');
                    return;
                }
                loadLevel(currentLanguage, i);
            });

            container.appendChild(tile);
        }
    }

    // ==========================================
    // 12. WORD CONNECT GAMEPLAY CORE
    // ==========================================
    function loadLevel(lang, lvl) {
        currentLanguage = lang;
        currentLevelNumber = lvl;
        activeLevelData = GAME_LEVELS[lang][lvl - 1];
        revealedWords.clear();

        document.getElementById('game-active-level-label').textContent = `LEVEL ${lvl}`;
        document.getElementById('game-active-lang-label').textContent = lang === 'id' ? 'Bahasa Indonesia' : 'English';
        document.getElementById('game-gems-count').textContent = state.gems;
        document.getElementById('bonus-jar-count').textContent = `${state.bonusWordsFound.length} Kata`;

        renderCrosswordBoard();
        renderLetterWheel('wheel-wrapper', 'wheel-svg', 'current-word-preview');
        switchView('game');
    }

    let isHammerActive = false;

    function deactivateHammer() {
        isHammerActive = false;
        const hammerBtn = document.getElementById('btn-booster-hammer');
        const board = document.getElementById('crossword-board');
        if (hammerBtn) hammerBtn.classList.remove('hammer-active');
        if (board) board.classList.remove('hammer-mode-board');
    }

    function checkRowCompletion(row) {
        if (!row) return;
        const word = row.dataset.word;
        if (!word) return;
        const tiles = Array.from(row.querySelectorAll('.word-tile'));
        const allRevealed = tiles.length > 0 && tiles.every(t => t.classList.contains('revealed'));
        if (allRevealed && !revealedWords.has(word)) {
            revealedWords.add(word);
            state.wordsFoundTotal++;
            var _discArr = currentLanguage === 'id' ? state.discoveredWordsId : state.discoveredWordsEn;
            if (!_discArr.includes(word)) _discArr.push(word);
            saveState();

            if (revealedWords.size === activeLevelData.targets.length) {
                setTimeout(() => {
                    handleLevelClear();
                }, 400);
            }
        }
    }

    function renderCrosswordBoard() {
        deactivateHammer();
        const board = document.getElementById('crossword-board');
        board.innerHTML = '';

        activeLevelData.targets.forEach((word) => {
            const row = document.createElement('div');
            row.className = 'word-row';
            row.dataset.word = word;

            for (let i = 0; i < word.length; i++) {
                const tile = document.createElement('div');
                tile.className = 'word-tile';
                tile.dataset.char = word[i];

                if (revealedWords.has(word)) {
                    tile.textContent = word[i];
                    tile.classList.add('revealed');
                } else {
                    tile.textContent = '';
                }

                // Re-play practice on click or Hammer reveal
                tile.addEventListener('click', () => {
                    if (isHammerActive) {
                        if (tile.classList.contains('revealed')) {
                            CustomUI.toast('Petak ini sudah terbuka! Ketuk petak kosong yang ingin dibuka.');
                            return;
                        }
                        if (state.gems < 50) {
                            Sound.playError();
                            CustomUI.toast('Gems tidak cukup! Butuh 50 💎 untuk Palu.', 'error');
                            deactivateHammer();
                            return;
                        }
                        spendGems(50);
                        Sound.playGemCollect();
                        tile.textContent = tile.dataset.char;
                        tile.classList.add('revealed', 'hammer-hit');
                        deactivateHammer();
                        CustomUI.toast('🔨 Petak berhasil dibuka dengan Palu! (-50 💎)', 'success');
                        checkRowCompletion(row);
                        return;
                    }

                    if (tile.classList.contains('revealed')) {
                        Sound.speak(word, currentLanguage);
                        showCenteredPopup(word, activeLevelData.definitions[word] || 'Kosa kata tersimpan.');
                    }
                });

                row.appendChild(tile);
            }
            board.appendChild(row);
        });
    }

    function renderLetterWheel(wrapperId, svgId, previewId) {
        const wrapper = document.getElementById(wrapperId);
        const svg = document.getElementById(svgId);
        const preview = document.getElementById(previewId);
        const letters = activeLevelData ? activeLevelData.letters : [];

        wrapper.querySelectorAll('.wheel-letter-btn').forEach(b => b.remove());
        if (svg) svg.innerHTML = '';
        if (preview) {
            preview.classList.remove('shake-error', 'shake-found');
            preview.textContent = '- - -';
        }
        selectedLetters = [];
        letterNodes = [];

        const radius = 90;
        const centerX = 130;
        const centerY = 130;
        const total = letters.length;

        letters.forEach((letter, index) => {
            const angle = (index / total) * 2 * Math.PI - Math.PI / 2;
            const x = centerX + radius * Math.cos(angle);
            const y = centerY + radius * Math.sin(angle);

            const btn = document.createElement('div');
            btn.className = 'wheel-letter-btn';
            btn.textContent = letter;
            btn.style.left = `${x - 24}px`;
            btn.style.top = `${y - 24}px`;
            btn.dataset.index = index;
            btn.dataset.letter = letter;

            const nodeObj = { index, letter, x, y, element: btn };
            letterNodes.push(nodeObj);
            wrapper.appendChild(btn);

            // Interactive Tap-to-Connect Letter Trigger
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                handleNodeTap(nodeObj, svg, preview);
            });
        });

        setupDragConnecting(wrapper, svg, preview);

        // Render virtual keyboard
        const kbContainerId = wrapperId === 'speedrun-wheel-wrapper' ? 'speedrun-virtual-keyboard' : 'wheel-virtual-keyboard';
        renderVirtualKeyboard(kbContainerId, letters, svgId, previewId);
    }

    // ==========================================
    // VIRTUAL KEYBOARD RENDERING & SYNC
    // ==========================================
    function renderVirtualKeyboard(containerId, letters, svgId, previewId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        container.innerHTML = '';
        if (!letters || letters.length === 0) return;

        const svg = document.getElementById(svgId);
        const preview = document.getElementById(previewId);

        letterNodes.forEach((node) => {
            const keyBtn = document.createElement('button');
            keyBtn.type = 'button';
            keyBtn.className = 'wheel-kb-key';
            keyBtn.textContent = node.letter;
            keyBtn.dataset.index = node.index;
            keyBtn.dataset.letter = node.letter;

            keyBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                handleNodeTap(node, svg, preview);
            });
            container.appendChild(keyBtn);
        });

        // Quick action keys inside virtual keyboard
        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 'wheel-kb-key action-key';
        resetBtn.textContent = '↺';
        resetBtn.title = 'Reset (Esc)';
        resetBtn.style.color = 'var(--neon-gold)';
        resetBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            clearWheelSelection(svg, preview);
        });
        container.appendChild(resetBtn);

        const backBtn = document.createElement('button');
        backBtn.type = 'button';
        backBtn.className = 'wheel-kb-key action-key';
        backBtn.textContent = '⌫';
        backBtn.title = 'Hapus (Backspace)';
        backBtn.style.color = '#ef4444';
        backBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            clearLastSelectedLetter(svg, preview);
        });
        container.appendChild(backBtn);

        const submitBtn = document.createElement('button');
        submitBtn.type = 'button';
        submitBtn.className = 'wheel-kb-key action-key';
        submitBtn.textContent = '✓';
        submitBtn.title = 'Kirim (Enter)';
        submitBtn.style.color = 'var(--neon-emerald)';
        submitBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            submitCurrentFormedWord(svg, preview);
        });
        container.appendChild(submitBtn);

        syncVirtualKeyboardActiveStates();
    }

    function syncVirtualKeyboardActiveStates() {
        const activeNodes = new Set(selectedLetters);
        document.querySelectorAll('.wheel-virtual-keyboard .wheel-kb-key:not(.action-key)').forEach(btn => {
            const idx = parseInt(btn.dataset.index, 10);
            const node = letterNodes[idx];
            if (node && activeNodes.has(node)) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    // ==========================================
    // INTERACTIVE TAP-TO-CONNECT HANDLERS
    // ==========================================
    function handleNodeTap(node, svg, preview) {
        // If clicking the last selected letter, treat as undo
        if (selectedLetters.length > 0 && selectedLetters[selectedLetters.length - 1] === node) {
            clearLastSelectedLetter(svg, preview);
            return;
        }

        // If clicking an already selected node earlier in the sequence, prevent duplicate
        if (selectedLetters.includes(node)) return;

        // Append to connection sequence
        selectedLetters.push(node);
        node.element.classList.add('active');
        Sound.playLetterConnect(selectedLetters.length - 1);

        // Draw clean connecting lines between all tapped letters sequentially
        redrawCleanConnectingLines(svg, null);
        const formed = selectedLetters.map(n => n.letter).join('');
        if (preview) {
            preview.classList.remove('shake-error', 'shake-found');
            preview.textContent = formed;
        }

        syncVirtualKeyboardActiveStates();

        // Auto-match check: If formed word matches an unsolved grid target word, validate automatically!
        if (activeLevelData && activeLevelData.targets && activeLevelData.targets.includes(formed) && !revealedWords.has(formed)) {
            setTimeout(() => {
                const currentFormed = selectedLetters.map(n => n.letter).join('');
                if (currentFormed === formed && !revealedWords.has(formed)) {
                    resetWheelVisualSelection(svg);
                    validateFormedWord(formed, preview);
                }
            }, 180);
        }
    }

    function resetWheelVisualSelection(svg) {
        selectedLetters = [];
        letterNodes.forEach(n => n.element.classList.remove('active'));
        if (svg) svg.innerHTML = '';
        syncVirtualKeyboardActiveStates();
    }

    function clearWheelSelection(svg, preview) {
        resetWheelVisualSelection(svg);
        if (preview) {
            preview.classList.remove('shake-error', 'shake-found');
            preview.textContent = '- - -';
        }
    }

    function clearLastSelectedLetter(svg, preview) {
        if (selectedLetters.length === 0) return;
        const popped = selectedLetters.pop();
        if (popped) popped.element.classList.remove('active');
        Sound.playSelect();
        redrawCleanConnectingLines(svg, null);
        const formed = selectedLetters.map(n => n.letter).join('');
        if (preview) {
            preview.classList.remove('shake-error', 'shake-found');
            preview.textContent = formed || '- - -';
        }
        syncVirtualKeyboardActiveStates();
    }

    function submitCurrentFormedWord(svg, preview) {
        const formed = selectedLetters.map(n => n.letter).join('');
        resetWheelVisualSelection(svg);

        if (formed.length >= 2) {
            validateFormedWord(formed, preview);
        } else if (formed.length === 1) {
            Sound.playError();
            if (preview) {
                preview.classList.remove('shake-error', 'shake-found');
                void preview.offsetWidth;
                preview.classList.add('shake-error');
                preview.textContent = '❌ Minimal 2 huruf!';
                setTimeout(() => {
                    preview.classList.remove('shake-error');
                    if (preview.textContent.includes('Minimal 2 huruf')) preview.textContent = '- - -';
                }, 800);
            }
            CustomUI.toast(currentLanguage === 'id' ? 'Pilih minimal 2 huruf untuk membentuk kata!' : 'Select at least 2 letters!', 'info');
        } else if (preview && !preview.classList.contains('shake-error') && !preview.classList.contains('shake-found')) {
            preview.textContent = '- - -';
        }
    }

    // Smooth Scramble & Rotation Animation on Shuffle
    function triggerWheelShuffle(wrapperId, svgId, previewId, letterArray) {
        if (!letterArray || letterArray.length === 0) return;
        const wrapper = document.getElementById(wrapperId);
        if (!wrapper) return;
        const centerBtn = wrapper.querySelector('.wheel-center-btn');
        const letterBtns = wrapper.querySelectorAll('.wheel-letter-btn');
        const svg = document.getElementById(svgId);
        const preview = document.getElementById(previewId);

        clearWheelSelection(svg, preview);
        Sound.playShuffle();

        if (centerBtn) {
            centerBtn.classList.remove('spinning');
            void centerBtn.offsetWidth;
            centerBtn.classList.add('spinning');
        }

        letterBtns.forEach((btn, idx) => {
            btn.classList.remove('shuffling', 'active');
            btn.style.animationDelay = `${idx * 40}ms`;
            void btn.offsetWidth;
            btn.classList.add('shuffling');
        });

        setTimeout(() => {
            // Fisher-Yates Scramble
            for (let i = letterArray.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [letterArray[i], letterArray[j]] = [letterArray[j], letterArray[i]];
            }
            renderLetterWheel(wrapperId, svgId, previewId);
            if (centerBtn) centerBtn.classList.remove('spinning');
        }, 280);
    }

    function setupDragConnecting(wrapper, svg, preview) {
        let isPointerDown = false;
        let isDraggingGesture = false;
        let startCoord = null;

        function getCoords(e) {
            const rect = wrapper.getBoundingClientRect();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            return {
                x: clientX - rect.left,
                y: clientY - rect.top
            };
        }

        function getNodeAt(pos) {
            return letterNodes.find(node => {
                const dx = pos.x - node.x;
                const dy = pos.y - node.y;
                return Math.sqrt(dx * dx + dy * dy) < 28;
            });
        }

        const startPointer = (e) => {
            isPointerDown = true;
            isDraggingGesture = false;
            startCoord = getCoords(e);
        };

        const movePointer = (e) => {
            if (!isPointerDown) return;
            const pos = getCoords(e);
            const dist = Math.hypot(pos.x - startCoord.x, pos.y - startCoord.y);

            // Once movement exceeds 9px, switch to drag connecting mode
            if (dist > 9 && !isDraggingGesture) {
                isDraggingGesture = true;
                const startHit = getNodeAt(startCoord);
                if (startHit && !selectedLetters.includes(startHit)) {
                    clearWheelSelection(svg, preview);
                    selectedLetters.push(startHit);
                    startHit.element.classList.add('active');
                    Sound.playLetterConnect(0);
                }
            }

            if (isDraggingGesture) {
                const hit = getNodeAt(pos);
                if (hit && !selectedLetters.includes(hit)) {
                    selectedLetters.push(hit);
                    hit.element.classList.add('active');
                    Sound.playLetterConnect(selectedLetters.length - 1);
                    syncVirtualKeyboardActiveStates();
                }
                redrawCleanConnectingLines(svg, pos);
                if (preview) {
                    preview.classList.remove('shake-error', 'shake-found');
                    preview.textContent = selectedLetters.map(n => n.letter).join('') || '- - -';
                }
            }
        };

        const endPointer = () => {
            if (!isPointerDown) return;
            isPointerDown = false;

            if (isDraggingGesture) {
                isDraggingGesture = false;
                const formed = selectedLetters.map(n => n.letter).join('');
                resetWheelVisualSelection(svg);
                if (formed.length >= 2) {
                    validateFormedWord(formed, preview);
                } else {
                    if (preview && !preview.classList.contains('shake-error') && !preview.classList.contains('shake-found')) {
                        preview.textContent = '- - -';
                    }
                }
            }
            // If it was just a tap without drag, do NOT clear selection!
            // This preserves Tap-to-Connect letter-by-letter mechanics.
        };

        wrapper.onpointerdown = startPointer;
        window.onpointermove = movePointer;
        window.onpointerup = endPointer;
    }

    function redrawCleanConnectingLines(svg, pointerPos) {
        if (!svg) return;
        svg.innerHTML = '';
        if (selectedLetters.length === 0) return;

        // Draw clean sequential lines between connected letters
        for (let i = 0; i < selectedLetters.length - 1; i++) {
            const n1 = selectedLetters[i];
            const n2 = selectedLetters[i + 1];
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', n1.x);
            line.setAttribute('y1', n1.y);
            line.setAttribute('x2', n2.x);
            line.setAttribute('y2', n2.y);
            line.setAttribute('stroke', '#00f2fe');
            line.setAttribute('stroke-width', '5');
            line.setAttribute('stroke-linecap', 'round');
            line.setAttribute('filter', 'drop-shadow(0 0 6px #00f2fe)');
            svg.appendChild(line);
        }

        // Live trailing line to pointer during drag mode
        if (pointerPos && selectedLetters.length > 0) {
            const last = selectedLetters[selectedLetters.length - 1];
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', last.x);
            line.setAttribute('y1', last.y);
            line.setAttribute('x2', pointerPos.x);
            line.setAttribute('y2', pointerPos.y);
            line.setAttribute('stroke', 'rgba(255, 0, 127, 0.7)');
            line.setAttribute('stroke-width', '4');
            line.setAttribute('stroke-linecap', 'round');
            svg.appendChild(line);
        }
    }

    function validateFormedWord(word, previewParam) {
        if (!activeLevelData) return;
        const isSpeedRun = views.speedrun && views.speedrun.classList.contains('active');
        const preview = previewParam || document.getElementById(isSpeedRun ? 'speedrun-word-preview' : 'current-word-preview');
        const boardContainer = document.getElementById(isSpeedRun ? 'speedrun-board' : 'crossword-board');

        const flashPreviewState = (cls, text, ms) => {
            if (!preview) return;
            preview.classList.remove('shake-error', 'shake-found');
            void preview.offsetWidth;
            if (cls) preview.classList.add(cls);
            preview.textContent = text;
            setTimeout(() => {
                if (cls) preview.classList.remove(cls);
                if (preview.textContent === text) preview.textContent = '- - -';
            }, ms);
        };

        // 1. Crossword Grid Target Word Match
        if (activeLevelData.targets.includes(word)) {
            const row = boardContainer
                ? boardContainer.querySelector(`.word-row[data-word="${word}"]`)
                : document.querySelector(`.word-row[data-word="${word}"]`);

            if (revealedWords.has(word)) {
                Sound.playSelect();
                flashPreviewState('shake-found', '⚠️ ' + word, 800);
                if (row) {
                    row.classList.remove('row-pulse-found');
                    void row.offsetWidth;
                    row.classList.add('row-pulse-found');
                    setTimeout(() => row.classList.remove('row-pulse-found'), 800);
                }
                CustomUI.toast(currentLanguage === 'id' ? `Kata "${word}" sudah kamu temukan!` : `Word "${word}" already found!`, 'info');
                return;
            }

            revealedWords.add(word);
            state.wordsFoundTotal++;
            Sound.playWordSuccess();

            // Track for Gudang Kata
            var _discArr = currentLanguage === 'id' ? state.discoveredWordsId : state.discoveredWordsEn;
            if (!_discArr.includes(word)) _discArr.push(word);

            if (row) {
                row.querySelectorAll('.word-tile').forEach((tile, idx) => {
                    tile.textContent = word[idx];
                    tile.classList.add('revealed');
                });
            }

            flashPreviewState(null, '✓ ' + word, 700);

            if (isSpeedRun) {
                const pts = word.length * 10;
                speedrunScore += pts;
                speedrunGems += 5;
                const scoreEl = document.getElementById('speedrun-score-display');
                const gemsEl = document.getElementById('speedrun-gems-earned');
                if (scoreEl) scoreEl.textContent = speedrunScore;
                if (gemsEl) gemsEl.textContent = `+${speedrunGems} 💎`;
                CustomUI.toast(`⚡ ${word}! +${pts} Skor (+5 💎)`, 'success');
                saveState();

                if (revealedWords.size === activeLevelData.targets.length && speedrunTimeLeft > 0) {
                    speedrunScore += 50;
                    speedrunGems += 10;
                    if (scoreEl) scoreEl.textContent = speedrunScore;
                    if (gemsEl) gemsEl.textContent = `+${speedrunGems} 💎`;
                    Sound.playLevelClear();
                    CustomUI.toast('🔥 Papan Selesai! +50 Skor +10 💎', 'success');
                    setTimeout(() => {
                        if (speedrunTimeLeft > 0 && views.speedrun && views.speedrun.classList.contains('active')) {
                            loadSpeedRunLevel();
                        }
                    }, 400);
                }
                return;
            }

            addGems(10); // Smooth count-up
            const def = activeLevelData.definitions[word] || (currentLanguage === 'id' ? 'Kosa kata resmi terverifikasi.' : 'Official verified vocabulary word.');
            Sound.speak(word, currentLanguage);
            showCenteredPopup(word, def);
            saveState();

            if (revealedWords.size === activeLevelData.targets.length) {
                handleLevelClear();
            }
            return;
        }

        // 2. Bonus Word Match
        if (activeLevelData.bonus && activeLevelData.bonus.includes(word)) {
            if (state.bonusWordsFound.includes(word)) {
                Sound.playSelect();
                flashPreviewState('shake-found', '⚠️ ' + word, 800);
                CustomUI.toast(currentLanguage === 'id' ? 'Kata bonus ini sudah masuk toples.' : 'Bonus word already in jar.', 'info');
                return;
            }

            state.bonusWordsFound.push(word);
            state.wordsFoundTotal++;
            Sound.playBonusWord();
            flashPreviewState(null, '🌟 ' + word, 800);

            if (isSpeedRun) {
                speedrunScore += 25;
                speedrunGems += 5;
                const scoreEl = document.getElementById('speedrun-score-display');
                const gemsEl = document.getElementById('speedrun-gems-earned');
                if (scoreEl) scoreEl.textContent = speedrunScore;
                if (gemsEl) gemsEl.textContent = `+${speedrunGems} 💎`;
                CustomUI.toast(`🌟 KATA BONUS ${word}! +25 Skor +5 💎`, 'success');
                saveState();
                return;
            }

            addGems(5); // Smooth count-up
            const jarEl = document.getElementById('bonus-jar-count');
            if (jarEl) jarEl.textContent = `${state.bonusWordsFound.length} Kata`;
            showCenteredPopup(word, currentLanguage === 'id' ? `🌟 KATA BONUS! +5 💎 ditambahkan ke toples!` : `🌟 BONUS WORD! +5 💎 added to jar!`);
            saveState();
            return;
        }

        // 3. Invalid Word — visible shake animation & error feedback
        Sound.playError();
        flashPreviewState('shake-error', '❌ ' + word, 800);
        if (boardContainer) {
            boardContainer.classList.remove('board-shake');
            void boardContainer.offsetWidth;
            boardContainer.classList.add('board-shake');
            setTimeout(() => boardContainer.classList.remove('board-shake'), 600);
        }
        CustomUI.toast(
            currentLanguage === 'id'
                ? `"${word}" bukan kata yang dicari di level ini.`
                : `"${word}" is not a target word in this level.`,
            'error'
        );
    }

    async function handleLevelClear() {
        Sound.playLevelClear();
        addGems(25); // Level completion reward count-up

        const completedList = currentLanguage === 'id' ? state.idCompletedLevels : state.enCompletedLevels;
        if (!completedList.includes(currentLevelNumber)) {
            completedList.push(currentLevelNumber);
        }

        // Milestone Background Unlocks
        const milestoneList = currentLanguage === 'id' ? SCENIC_ARCHIVE_ID : SCENIC_ARCHIVE_EN;
        const unlockedStorage = currentLanguage === 'id' ? state.unlockedBackgroundsId : state.unlockedBackgroundsEn;
        const milestone = milestoneList.find(m => m.level === currentLevelNumber);

        if (milestone && !unlockedStorage.includes(milestone.level)) {
            unlockedStorage.push(milestone.level);
            CustomUI.alert(`Warna tema latar "${milestone.title}" kini telah terbuka di Background Archive!`, 'Tema Baru Terbuka!', '🎨');
        }

        checkCertificateThresholds();
        saveState();

        setTimeout(async () => {
            if (currentLevelNumber < 100) {
        const proceed = await CustomUI.confirm(`Selamat! Kamu mendapatkan +25 💎!\nLanjut ke Level ${currentLevelNumber + 1}?`, `Level ${currentLevelNumber} Selesai!`, '🏆');
                if (proceed) {
                    loadLevel(currentLanguage, currentLevelNumber + 1);
                } else {
                    switchView('selector');
                    renderLevelSelector();
                }
            } else {
                triggerFireworks();
                await CustomUI.alert(`Kamu telah menamatkan seluruh 100 Level ${currentLanguage === 'id' ? 'Bahasa Indonesia' : 'English'}! Buka menu Sertifikat untuk melihat prestasimu!`, 'Luar Biasa!', '👑');
                switchView('certificates');
                renderCertificate(currentLanguage === 'id' ? 'id' : 'en');
            }
        }, 1200);
    }

    // ==========================================
    // 13. CENTERED DYNAMIC TTS POPUP
    // ==========================================
    function showCenteredPopup(word, definition) {
        const popup = document.getElementById('centered-tts-popup');
        const wordEl = document.getElementById('popup-word-text');
        const defEl = document.getElementById('popup-def-text');
        const progressEl = document.getElementById('popup-progress');

        wordEl.textContent = word;
        defEl.textContent = definition;

        popup.classList.add('show');

        progressEl.style.transition = 'none';
        progressEl.style.transform = 'scaleX(1)';
        setTimeout(() => {
            progressEl.style.transition = 'transform 2.5s linear';
            progressEl.style.transform = 'scaleX(0)';
        }, 20);

        clearTimeout(activePopupTimeout);
        activePopupTimeout = setTimeout(() => {
            popup.classList.remove('show');
        }, 2600);

        document.getElementById('btn-popup-audio').onclick = () => {
            Sound.speak(word, currentLanguage);
        };

        document.getElementById('btn-popup-close').onclick = () => {
            clearTimeout(activePopupTimeout);
            popup.classList.remove('show');
        };
    }

    // ==========================================
    // 14. POWER-UPS & BOOSTERS
    // ==========================================
    function initBoosters() {
        const wandBtn = document.getElementById('btn-booster-wand');
        if (wandBtn) {
            wandBtn.addEventListener('click', () => {
                deactivateHammer();
                if (state.gems < 40) {
                    Sound.playError();
                    CustomUI.toast('Gems tidak cukup! Butuh 40 💎.', 'error');
                    return;
                }
                const unrevealedTiles = Array.from(document.querySelectorAll('.word-tile:not(.revealed)'));
                if (unrevealedTiles.length === 0) {
                    CustomUI.toast('Semua huruf sudah terbuka!');
                    return;
                }
                spendGems(40);
                Sound.playGemCollect();
                const targetTile = unrevealedTiles[Math.floor(Math.random() * unrevealedTiles.length)];
                targetTile.textContent = targetTile.dataset.char;
                targetTile.classList.add('revealed');
                checkRowCompletion(targetTile.closest('.word-row'));
            });
        }

        const bombBtn = document.getElementById('btn-booster-bomb');
        if (bombBtn) {
            bombBtn.addEventListener('click', () => {
                deactivateHammer();
                if (state.gems < 75) {
                    Sound.playError();
                    CustomUI.toast('Gems tidak cukup! Butuh 75 💎.', 'error');
                    return;
                }
                // Target rows that are uncompleted to blast in one concentrated cluster area
                const boardEl = document.getElementById('crossword-board') || document;
                const uncompletedRows = Array.from(boardEl.querySelectorAll('.word-row')).filter(r => {
                    return r.querySelector('.word-tile:not(.revealed)');
                });
                if (uncompletedRows.length === 0) {
                    CustomUI.toast('Semua huruf sudah terbuka!');
                    return;
                }

                // Pick the row with the most unrevealed tiles
                uncompletedRows.sort((a, b) => {
                    const unrevA = a.querySelectorAll('.word-tile:not(.revealed)').length;
                    const unrevB = b.querySelectorAll('.word-tile:not(.revealed)').length;
                    return unrevB - unrevA;
                });

                const targetRow = uncompletedRows[0];
                const unrevealedInRow = Array.from(targetRow.querySelectorAll('.word-tile:not(.revealed)'));
                const countToReveal = Math.min(3, unrevealedInRow.length);

                spendGems(75);
                Sound.playGemCollect();

                for (let i = 0; i < countToReveal; i++) {
                    const tile = unrevealedInRow[i];
                    tile.textContent = tile.dataset.char;
                    tile.classList.add('revealed', 'bomb-revealed');
                }

                CustomUI.toast('💥 BOOM!', 'success');
                checkRowCompletion(targetRow);
            });
        }

        const hammerBtn = document.getElementById('btn-booster-hammer');
        if (hammerBtn) {
            hammerBtn.addEventListener('click', () => {
                const boardEl = document.getElementById('crossword-board') || document;
                const unrevealedTiles = Array.from(boardEl.querySelectorAll('.word-tile:not(.revealed)'));
                if (unrevealedTiles.length === 0) {
                    CustomUI.toast('Semua huruf di papan sudah terbuka!');
                    return;
                }
                if (state.gems < 50) {
                    Sound.playError();
                    CustomUI.toast('Gems tidak cukup! Butuh 50 💎 untuk Palu.', 'error');
                    return;
                }
                // Toggle mode
                if (isHammerActive) {
                    deactivateHammer();
                    CustomUI.toast('Mode Palu dibatalkan.');
                } else {
                    isHammerActive = true;
                    hammerBtn.classList.add('hammer-active');
                    const board = document.getElementById('crossword-board');
                    if (board) board.classList.add('hammer-mode-board');
                    CustomUI.toast('🔨 Mode Palu Aktif! Ketuk petak kosong yang ingin dibuka (50 💎).', 'info');
                }
            });
        }

        document.getElementById('btn-shuffle-wheel').addEventListener('click', () => {
            if (!activeLevelData) return;
            triggerWheelShuffle('wheel-wrapper', 'wheel-svg', 'current-word-preview', activeLevelData.letters);
        });

        // Tap-to-Connect Interactive Controls (Clear, Reset, Submit, Preview click)
        const btnClearWord = document.getElementById('btn-clear-word');
        const btnResetWord = document.getElementById('btn-reset-word');
        const btnSubmitWord = document.getElementById('btn-submit-word');
        const wordPreview = document.getElementById('current-word-preview');

        if (btnClearWord) {
            btnClearWord.addEventListener('click', () => {
                clearLastSelectedLetter(document.getElementById('wheel-svg'), document.getElementById('current-word-preview'));
            });
        }
        if (btnResetWord) {
            btnResetWord.addEventListener('click', () => {
                clearWheelSelection(document.getElementById('wheel-svg'), document.getElementById('current-word-preview'));
            });
        }
        if (btnSubmitWord) {
            btnSubmitWord.addEventListener('click', () => {
                submitCurrentFormedWord(document.getElementById('wheel-svg'), document.getElementById('current-word-preview'));
            });
        }
        if (wordPreview) {
            wordPreview.addEventListener('click', () => {
                submitCurrentFormedWord(document.getElementById('wheel-svg'), document.getElementById('current-word-preview'));
            });
        }

        // Virtual Keyboard Toggle Handler
        const btnToggleWheelKb = document.getElementById('btn-toggle-wheel-kb');
        const wheelKbContainer = document.getElementById('wheel-virtual-keyboard');
        if (btnToggleWheelKb && wheelKbContainer) {
            btnToggleWheelKb.addEventListener('click', () => {
                const isHidden = wheelKbContainer.style.display === 'none' || !wheelKbContainer.style.display;
                if (isHidden) {
                    wheelKbContainer.style.display = 'flex';
                    btnToggleWheelKb.textContent = '⌨️ Sembunyikan Keyboard';
                } else {
                    wheelKbContainer.style.display = 'none';
                    btnToggleWheelKb.textContent = '⌨️ Tampilkan Keyboard';
                }
            });
        }
    }

    // ==========================================
    // 15. SPEED RUN MODE (60s)
    // ==========================================
    function startSpeedRunMode() {
        speedrunTimeLeft = 60;
        speedrunScore = 0;
        speedrunGems = 0;
        switchView('speedrun');

        const timerFill = document.getElementById('speedrun-timer-fill');
        const timerDisplay = document.getElementById('speedrun-time-display');
        const scoreDisplay = document.getElementById('speedrun-score-display');
        const gemsDisplay = document.getElementById('speedrun-gems-earned');

        timerFill.style.width = '100%';
        timerDisplay.textContent = '60s';
        scoreDisplay.textContent = '0';
        gemsDisplay.textContent = '+0 💎';

        loadSpeedRunLevel();

        clearInterval(speedrunTimerInterval);
        speedrunTimerInterval = setInterval(() => {
            speedrunTimeLeft--;
            timerDisplay.textContent = `${speedrunTimeLeft}s`;
            timerFill.style.width = `${(speedrunTimeLeft / 60) * 100}%`;

            if (speedrunTimeLeft <= 0) {
                clearInterval(speedrunTimerInterval);
                endSpeedRun();
            }
        }, 1000);
    }

    function loadSpeedRunLevel() {
        const pool = (GAME_LEVELS && GAME_LEVELS[currentLanguage] && GAME_LEVELS[currentLanguage].length > 0)
            ? GAME_LEVELS[currentLanguage]
            : GAME_LEVELS.id;
        const picked = pool[Math.floor(Math.random() * pool.length)];
        activeLevelData = {
            targets: picked.targets.slice(),
            letters: picked.letters.slice(),
            bonus: picked.bonus ? picked.bonus.slice() : [],
            definitions: picked.definitions || {}
        };
        revealedWords.clear();

        const board = document.getElementById('speedrun-board');
        if (!board) return;
        board.innerHTML = '';
        activeLevelData.targets.forEach((word) => {
            const row = document.createElement('div');
            row.className = 'word-row';
            row.dataset.word = word;
            for (let i = 0; i < word.length; i++) {
                const tile = document.createElement('div');
                tile.className = 'word-tile';
                tile.dataset.char = word[i];
                row.appendChild(tile);
            }
            board.appendChild(row);
        });

        renderLetterWheel('speedrun-wheel-wrapper', 'speedrun-wheel-svg', 'speedrun-word-preview');
        
        const speedrunShuffleBtn = document.getElementById('btn-speedrun-shuffle');
        if (speedrunShuffleBtn) {
            speedrunShuffleBtn.onclick = () => {
                triggerWheelShuffle('speedrun-wheel-wrapper', 'speedrun-wheel-svg', 'speedrun-word-preview', activeLevelData.letters);
            };
        }

        const btnSrClear = document.getElementById('btn-speedrun-clear');
        const btnSrReset = document.getElementById('btn-speedrun-reset');
        const btnSrSubmit = document.getElementById('btn-speedrun-submit');
        const srWordPreview = document.getElementById('speedrun-word-preview');

        if (btnSrClear) {
            btnSrClear.onclick = () => {
                clearLastSelectedLetter(document.getElementById('speedrun-wheel-svg'), document.getElementById('speedrun-word-preview'));
            };
        }
        if (btnSrReset) {
            btnSrReset.onclick = () => {
                clearWheelSelection(document.getElementById('speedrun-wheel-svg'), document.getElementById('speedrun-word-preview'));
            };
        }
        if (btnSrSubmit) {
            btnSrSubmit.onclick = () => {
                submitCurrentFormedWord(document.getElementById('speedrun-wheel-svg'), document.getElementById('speedrun-word-preview'));
            };
        }
        if (srWordPreview) {
            srWordPreview.onclick = () => {
                submitCurrentFormedWord(document.getElementById('speedrun-wheel-svg'), document.getElementById('speedrun-word-preview'));
            };
        }

        const btnToggleSrKb = document.getElementById('btn-speedrun-toggle-kb');
        const srKbContainer = document.getElementById('speedrun-virtual-keyboard');
        if (btnToggleSrKb && srKbContainer) {
            btnToggleSrKb.onclick = () => {
                const isHidden = srKbContainer.style.display === 'none' || !srKbContainer.style.display;
                if (isHidden) {
                    srKbContainer.style.display = 'flex';
                    btnToggleSrKb.textContent = '⌨️ Sembunyikan Keyboard';
                } else {
                    srKbContainer.style.display = 'none';
                    btnToggleSrKb.textContent = '⌨️ Tampilkan Keyboard';
                }
            };
        }
    }

    async function endSpeedRun() {
        Sound.playLevelClear();
        addGems(speedrunGems);
        await CustomUI.alert(`Skor Akhir: ${speedrunScore}\nBonus Gems Didapat: +${speedrunGems} 💎`, 'Speed Run Berakhir!', '⏱️');
        switchView('lobby');
    }

    // ==========================================
    // 16. ADVANCED TEBAK GAMBAR WITH REBUS PUZZLE CLUES
    // ==========================================
    let tebakRevealedIndices = new Set();

    function renderTebakProgressiveHint(answer) {
        const chars = [];
        for (let i = 0; i < answer.length; i++) {
            const c = answer[i];
            if (c === ' ') {
                chars.push('   ');
            } else if (tebakRevealedIndices.has(i)) {
                chars.push(c);
            } else {
                chars.push('_');
            }
        }
        const hintEl = document.getElementById('tebak-hint-letters');
        if (hintEl) hintEl.textContent = chars.join(' ');
    }

    function loadTebakGambar() {
        const pool = TEBAK_GAMBAR_TIERS[currentTebakDiff];
        const idx = state.tebakDiffIndices[currentTebakDiff] % pool.length;
        const currentData = pool[idx];

        document.getElementById('tebak-level-indicator').textContent = 
            `TINGKAT: ${currentTebakDiff.toUpperCase()}`;

        const rebusBoard = document.getElementById('tebak-rebus-board');
        rebusBoard.innerHTML = '';

        // Render Rebus Visuals WITHOUT Leaking Answer Text (Point 8)
        currentData.rebus.forEach(item => {
            if (item.symbol) {
                const sym = document.createElement('div');
                sym.className = 'rebus-math-symbol';
                sym.textContent = item.symbol;
                rebusBoard.appendChild(sym);
            } else {
                const rItem = document.createElement('div');
                rItem.className = 'rebus-item';

                // Only show modification tags (prefix / strikethrough / replace / suffix) without leaking base word text
                let subtextHTML = '';
                if (item.prefix) {
                    subtextHTML += `<span class="replace-tag">${item.prefix}+</span>`;
                }
                if (item.strike) {
                    subtextHTML += `<span class="strikethrough-tag">-${item.strike}</span>${item.replace ? `<span class="replace-tag">+${item.replace}</span>` : ''}`;
                }
                if (item.suffix) {
                    subtextHTML += `<span class="replace-tag">+${item.suffix}</span>`;
                }

                rItem.innerHTML = `
                    <div class="rebus-art-box">${item.icon}</div>
                    ${subtextHTML ? `<div class="rebus-subtext">${subtextHTML}</div>` : ''}
                `;
                rebusBoard.appendChild(rItem);
            }
        });

        document.getElementById('tebak-clue-text').textContent = currentData.clue;

        // Initialize Progressive Hint: 1st letter starter, rest masked (Point 9)
        tebakRevealedIndices.clear();
        if (currentData.answer.length > 0 && currentData.answer[0] !== ' ') {
            tebakRevealedIndices.add(0);
        }
        renderTebakProgressiveHint(currentData.answer);

        const input = document.getElementById('tebak-user-input');
        input.value = '';
        input.blur();
        if (!views.tebakGambar || !views.tebakGambar.classList.contains('active')) {
            switchView('tebakGambar');
        } else {
            updateHeaderUI();
        }
    }

    async function submitTebakGambarAnswer() {
        const pool = TEBAK_GAMBAR_TIERS[currentTebakDiff];
        const idx = state.tebakDiffIndices[currentTebakDiff] % pool.length;
        const currentData = pool[idx];

        const input = document.getElementById('tebak-user-input');
        const rawVal = input.value.trim();
        if (!rawVal) return;

        // Normalisasi teks universal: hilangkan seluruh spasi, tanda minus/tanda baca
        const normalizeStr = (s) => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        const userNorm = normalizeStr(rawVal);
        const ansNorm = normalizeStr(currentData.answer);

        // Cek kecocokan apakah diketik dengan spasi, tanpa spasi, atau tanda hubung
        let isCorrect = (userNorm === ansNorm);

        // Cek daftar variasi alias jawaban jika tersedia
        if (!isCorrect && currentData.aliases && Array.isArray(currentData.aliases)) {
            isCorrect = currentData.aliases.some(alias => normalizeStr(alias) === userNorm);
        }

        // Cek kecocokan kalimat satu spasi standar
        if (!isCorrect) {
            const cleanUser = rawVal.toUpperCase().replace(/\s+/g, ' ');
            const cleanAns = currentData.answer.trim().toUpperCase().replace(/\s+/g, ' ');
            if (cleanUser === cleanAns) isCorrect = true;
        }

        if (isCorrect) {
            const prevScrollY = window.scrollY;
            input.blur();
            Sound.playWordSuccess();
            addGems(20);
            state.tebakDiffIndices[currentTebakDiff]++;
            Sound.speak(currentData.answer, 'id');
            saveState();

            await CustomUI.alert(`Jawabannya adalah "${currentData.answer}".\nKamu mendapatkan +20 💎!`, 'Benar Sekali!', '🎉');
            loadTebakGambar();
            requestAnimationFrame(() => {
                if (Math.abs(window.scrollY - prevScrollY) > 4) {
                    window.scrollTo({ top: prevScrollY, behavior: 'auto' });
                }
            });
        } else {
            Sound.playError();
            CustomUI.toast('Jawaban belum tepat, silakan coba lagi!', 'error');
            if (document.activeElement === input) {
                input.select();
            }
        }
    }

    function initTebakGambar() {
        document.querySelectorAll('.diff-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentTebakDiff = btn.dataset.diff;
                loadTebakGambar();
            });
        });

        // Dedicated Kirim Button & Physical Enter key (Point 11)
        document.getElementById('btn-submit-tebak').addEventListener('click', submitTebakGambarAnswer);

        document.getElementById('tebak-user-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                submitTebakGambarAnswer();
            }
        });

        // Custom Web-Built On-Screen Arcade Keyboard (Point 11)
        const vKeyboard = document.getElementById('tebak-virtual-keyboard');
        if (vKeyboard) {
            vKeyboard.querySelectorAll('.tebak-kb-key').forEach(keyBtn => {
                keyBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    const input = document.getElementById('tebak-user-input');
                    const charKey = keyBtn.dataset.key;
                    const action = keyBtn.dataset.action;

                    if (charKey !== undefined) {
                        input.value += charKey;
                        Sound.playSelect();
                    } else if (action === 'clear') {
                        input.value = input.value.slice(0, -1);
                        Sound.playSelect();
                    } else if (action === 'submit') {
                        submitTebakGambarAnswer();
                    }
                });
            });
        }

        // Progressive 1-Letter Hint System (Point 9)
        document.getElementById('btn-tebak-hint').addEventListener('click', () => {
            const pool = TEBAK_GAMBAR_TIERS[currentTebakDiff];
            const idx = state.tebakDiffIndices[currentTebakDiff] % pool.length;
            const currentData = pool[idx];

            const hiddenIndices = [];
            for (let i = 0; i < currentData.answer.length; i++) {
                if (currentData.answer[i] !== ' ' && !tebakRevealedIndices.has(i)) {
                    hiddenIndices.push(i);
                }
            }

            if (hiddenIndices.length === 0) {
                CustomUI.toast('Semua huruf petunjuk sudah terbuka!', 'info');
                return;
            }

            if (state.gems < 15) {
                CustomUI.toast('Gems tidak cukup untuk membuka petunjuk! (Butuh 15 💎)', 'error');
                return;
            }

            spendGems(15);
            Sound.playGemCollect();

            // Reveal strictly 1 random hidden letter
            const pickedIdx = hiddenIndices[Math.floor(Math.random() * hiddenIndices.length)];
            tebakRevealedIndices.add(pickedIdx);
            renderTebakProgressiveHint(currentData.answer);
            CustomUI.toast(`+1 Huruf '${currentData.answer[pickedIdx]}' terbuka!`, 'success');
        });

        document.getElementById('btn-tebak-skip').addEventListener('click', () => {
            state.tebakDiffIndices[currentTebakDiff]++;
            saveState();
            loadTebakGambar();
        });
    }

    // ==========================================
    // 17. TRULY RANDOMIZED DAILY QUIZ (A, B, C, D) & 24H COOLDOWN (7 SOAL)
    // ==========================================
    const DAILY_QUIZ_COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 jam cooldown
    const DAILY_QUIZ_SESSION_SIZE = 7;

    let dailyQuizSessionIndex = 0;
    let dailyQuizSessionPool = [];

    function formatDailyQuizCountdown(remainingMs) {
        if (remainingMs <= 0) return '00:00:00';
        const totalSecs = Math.ceil(remainingMs / 1000);
        const h = Math.floor(totalSecs / 3600);
        const m = Math.floor((totalSecs % 3600) / 60);
        const s = totalSecs % 60;
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    function formatDailyQuizRemainingFriendly(remainingMs) {
        if (remainingMs <= 0) return '0 detik';
        const totalSecs = Math.ceil(remainingMs / 1000);
        const h = Math.floor(totalSecs / 3600);
        const m = Math.floor((totalSecs % 3600) / 60);
        const s = totalSecs % 60;
        const parts = [];
        if (h > 0) parts.push(`${h} jam`);
        if (m > 0 || h > 0) parts.push(`${m} menit`);
        parts.push(`${s} detik`);
        return parts.join(' ');
    }

    function updateDailyQuizCardLobbyTimer() {
        const cardDesc = document.getElementById('daily-quiz-card-desc');
        if (!cardDesc) return;
        const elapsed = Date.now() - (state.lastDailyQuizCompleted || 0);
        const remaining = DAILY_QUIZ_COOLDOWN_MS - elapsed;
        if (!state.lastDailyQuizCompleted || remaining <= 0) {
            cardDesc.textContent = 'Tantangan 7 kuis kosa kata harian dengan 4 pilihan acak (A, B, C, D) berhadiah Gems.';
        } else {
            cardDesc.textContent = `Daily Quiz selesai! Reset dalam ${formatDailyQuizCountdown(remaining)}.`;
        }
    }

    function getShuffledDailyPool() {
        const pool = [...DAILY_QUIZ_RAW];
        for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        return pool.slice(0, DAILY_QUIZ_SESSION_SIZE);
    }

    function openDailyQuiz() {
        const elapsed = Date.now() - (state.lastDailyQuizCompleted || 0);
        const remaining = DAILY_QUIZ_COOLDOWN_MS - elapsed;
        if (state.lastDailyQuizCompleted && remaining > 0) {
            const timeRemainingText = formatDailyQuizRemainingFriendly(remaining);
            CustomUI.alert(
                `Daily Quiz sudah di kerjakan! Tunggu ${timeRemainingText} lagi dan kau akan bisa mengerjakan Daily Quiz Kembali!`,
                'Daily Quiz Selesai',
                '📅'
            );
            return;
        }

        dailyQuizSessionIndex = 0;
        dailyQuizSessionPool = getShuffledDailyPool();
        loadDailyQuizQuestion();
        switchView('dailyQuiz');
    }

    function loadDailyQuizQuestion() {
        if (!dailyQuizSessionPool || dailyQuizSessionPool.length === 0) {
            dailyQuizSessionPool = getShuffledDailyPool();
        }

        const raw = dailyQuizSessionPool[dailyQuizSessionIndex] || DAILY_QUIZ_RAW[0];

        const progressBadge = document.getElementById('daily-quiz-progress-badge');
        if (progressBadge) {
            progressBadge.textContent = `SOAL ${dailyQuizSessionIndex + 1} DARI ${DAILY_QUIZ_SESSION_SIZE}`;
        }

        document.getElementById('daily-quiz-question').textContent = raw.question;
        const optionsBox = document.getElementById('daily-quiz-options');
        const feedback = document.getElementById('daily-quiz-feedback');
        const nextBtn = document.getElementById('btn-next-quiz');

        optionsBox.innerHTML = '';
        feedback.style.display = 'none';
        nextBtn.style.display = 'none';

        const allOptions = [
            { text: raw.correctAnswer, isCorrect: true },
            ...raw.distractors.map(d => ({ text: d, isCorrect: false }))
        ];

        // Fisher-Yates Shuffle for true randomness across all 4 positions
        for (let i = allOptions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [allOptions[i], allOptions[j]] = [allOptions[j], allOptions[i]];
        }

        const letters = ['A', 'B', 'C', 'D'];

        allOptions.forEach((opt, idx) => {
            const btn = document.createElement('button');
            btn.className = 'quiz-option-btn';
            btn.innerHTML = `
                <span class="opt-badge">${letters[idx]}</span>
                <span>${opt.text}</span>
            `;

            btn.addEventListener('click', () => {
                optionsBox.querySelectorAll('button').forEach(b => b.disabled = true);

                if (opt.isCorrect) {
                    Sound.playWordSuccess();
                    addGems(15);
                    btn.classList.add('correct');
                    feedback.style.display = 'block';
                    feedback.style.background = 'rgba(16, 185, 129, 0.2)';
                    feedback.style.border = '1px solid var(--neon-emerald)';
                    feedback.innerHTML = `✅ <b>BENAR! (+15 💎)</b><br>${raw.explanation}`;
                } else {
                    Sound.playError();
                    btn.classList.add('wrong');
                    optionsBox.querySelectorAll('.quiz-option-btn').forEach((b, i) => {
                        if (allOptions[i].isCorrect) b.classList.add('correct');
                    });
                    feedback.style.display = 'block';
                    feedback.style.background = 'rgba(239, 68, 68, 0.2)';
                    feedback.style.border = '1px solid #ef4444';
                    feedback.innerHTML = `❌ <b>BELUM TEPAT</b><br>${raw.explanation}`;
                }

                nextBtn.style.display = 'block';
                const isLast = (dailyQuizSessionIndex === DAILY_QUIZ_SESSION_SIZE - 1);
                nextBtn.textContent = isLast ? 'Selesai ✓' : 'Soal Berikutnya →';
            });

            optionsBox.appendChild(btn);
        });

        nextBtn.onclick = async () => {
            dailyQuizSessionIndex++;
            if (dailyQuizSessionIndex >= DAILY_QUIZ_SESSION_SIZE) {
                state.lastDailyQuizCompleted = Date.now();
                saveState();
                updateDailyQuizCardLobbyTimer();
                await CustomUI.alert(
                    'Terima kasih sudah mengerjakan Daily Quiz!\n\nSeluruh 7 tantangan kata hari ini telah kamu selesaikan dengan gemilang. Countdown 24 jam telah dimulai, silakan kembali lagi besok!',
                    'Terima Kasih!',
                    '🎉'
                );
                switchView('lobby');
            } else {
                loadDailyQuizQuestion();
            }
        };
    }

    function loadDailyQuiz() {
        openDailyQuiz();
    }

    // ==========================================
    // 18. SEPARATED BACKGROUND ARCHIVE (INDO VS EN)
    // ==========================================
    function renderBackgroundArchive() {
        const container = document.getElementById('archive-grid-container');
        container.innerHTML = '';

        const milestoneList = activeArchiveTab === 'id' ? SCENIC_ARCHIVE_ID : SCENIC_ARCHIVE_EN;
        const unlockedStorage = activeArchiveTab === 'id' ? state.unlockedBackgroundsId : state.unlockedBackgroundsEn;

        document.getElementById('archive-id-count').textContent = state.unlockedBackgroundsId.length;
        document.getElementById('archive-en-count').textContent = state.unlockedBackgroundsEn.length;

        milestoneList.forEach(bg => {
            const card = document.createElement('div');
            card.className = 'archive-card glass-panel';
            const isUnlocked = unlockedStorage.includes(bg.level);
            const isActive = (state.activeScenicTheme || '') === (bg.themeClass || '');

            card.innerHTML = `
                <div class="archive-scenic-preview ${isActive ? 'active-theme' : ''}" style="background: ${bg.previewGradient}">
                    <span style="font-size: 2.2rem;">${isUnlocked ? '🏞️' : '🔒'}</span>
                    <span style="font-size: 0.8rem; font-weight: 700; color: #fff; margin-top: 4px;">Level ${bg.level}</span>
                </div>
                <div>
                    <h4 style="font-size: 1.05rem; color: var(--neon-cyan); margin-bottom: 4px;">${bg.title}</h4>
                    <p style="font-size: 0.8rem; color: var(--text-secondary); line-height: 1.4;">${bg.desc}</p>
                </div>
                <button class="btn-secondary" style="margin-top: 6px;" ${!isUnlocked ? 'disabled' : ''}>
                    ${isActive ? '✓ Sedang Dipakai' : isUnlocked ? 'Terapkan Pemandangan' : `Terkunci (Level ${bg.level})`}
                </button>
            `;

            if (isUnlocked) {
                card.querySelector('button').addEventListener('click', () => {
                    state.activeScenicTheme = bg.themeClass;
                    Sound.playSelect();
                    saveState();
                    renderBackgroundArchive();
                    CustomUI.toast(`Pemandangan alam "${bg.title}" berhasil diterapkan!`, 'success');
                });
            }

            container.appendChild(card);
        });
    }

    // ==========================================
    // 19. 3-TIER PRESTIGIOUS CERTIFICATES & REWARDS
    // ==========================================
    function checkCertificateThresholds() {
        const idDone = state.idCompletedLevels.length >= 100;
        const enDone = state.enCompletedLevels.length >= 100;

        if (idDone && enDone) {
            state.title = 'Master Dwibhasa';
        } else if (idDone) {
            state.title = 'Penjelajah Kata Nusantara';
        } else if (enDone) {
            state.title = 'Word Explorer';
        }
        saveState();
    }

    function renderCertificate(tier = 'id') {
        const card = document.getElementById('certificate-display-card');
        const idDone = state.idCompletedLevels.length >= 100;
        const enDone = state.enCompletedLevels.length >= 100;

        if (tier === 'id') {
            card.innerHTML = `
                <div class="cert-ornament">🇮🇩 🇮🇩 🇮🇩</div>
                <h3 class="cert-title">SERTIFIKAT BAHASA INDONESIA</h3>
                <div style="font-size: 0.95rem; color: var(--text-secondary); margin-bottom: 8px;">Diberikan secara terhormat kepada:</div>
                <div class="cert-recipient">${state.playerName}</div>
                <p class="cert-text">
                    Atas ketekunan luar biasa menyelesaikan seluruh 100 Tingkatan Teka-Teki Kosa Kata Bahasa Indonesia, 
                    membuktikan kecintaan mendalam pada bahasa persatuan serta berhak menyandang gelar kehormatan:
                </p>
                <div style="font-family: var(--font-heading); font-size: 1.5rem; color: var(--neon-cyan); margin-bottom: 16px;">
                    "PENJELAJAH KATA NUSANTARA"
                </div>
                <div class="cert-seal">${idDone ? '🏅' : '🔒'}</div>
                <div style="font-weight: 700; color: ${idDone ? 'var(--neon-emerald)' : '#888'};">
                    ${idDone ? 'STATUS: RESMI TERVERIFIKASI' : `PROGRES: ${state.idCompletedLevels.length} / 100 LEVEL`}
                </div>
            `;
        } else if (tier === 'en') {
            card.innerHTML = `
                <div class="cert-ornament">🇬🇧 🌍 🇬🇧</div>
                <h3 class="cert-title">CERTIFICATE OF ENGLISH PROFICIENCY</h3>
                <div style="font-size: 0.95rem; color: var(--text-secondary); margin-bottom: 8px;">This certificate is proudly conferred upon:</div>
                <div class="cert-recipient">${state.playerName}</div>
                <p class="cert-text">
                    For extraordinary mastery in discovering, pronouncing, and completing all 100 Levels of English vocabulary puzzles,
                    duly recognized and decorated with the international distinction:
                </p>
                <div style="font-family: var(--font-heading); font-size: 1.5rem; color: var(--neon-pink); margin-bottom: 16px;">
                    "HONORARY WORD EXPLORER"
                </div>
                <div class="cert-seal">${enDone ? '🎖️' : '🔒'}</div>
                <div style="font-weight: 700; color: ${enDone ? 'var(--neon-emerald)' : '#888'};">
                    ${enDone ? 'STATUS: OFFICIAL PROFICIENCY CONFIRMED' : `PROGRESS: ${state.enCompletedLevels.length} / 100 LEVELS`}
                </div>
            `;
        } else {
            const allDone = idDone && enDone;
            card.innerHTML = `
                <div class="cert-ornament">👑 ⚡ 👑</div>
                <h3 class="cert-title" style="color: var(--neon-gold);">GRAND FINALE TROPHY & MASTER DWIBHASA</h3>
                <div style="font-size: 0.95rem; color: var(--text-secondary); margin-bottom: 8px;">Penganugerahan Tertinggi Puncak Jagat Aksara:</div>
                <div class="cert-recipient">${state.playerName}</div>
                <p class="cert-text">
                    Pencapaian legendaris menaklukkan total 200 Tingkatan Kosa Kata Lintas Dwibahasa. 
                    Membuka gerbang kearifan tanpa batas sebagai Penyelamat & Penguasa Tertinggi:
                </p>
                <div style="font-family: var(--font-heading); font-size: 1.7rem; color: var(--neon-gold); margin-bottom: 16px; text-shadow: 0 0 20px rgba(255, 215, 0, 0.6);">
                    "MASTER DWIBHASA / PENYELAMAT VOCAB ARCADE"
                </div>
                <div class="cert-seal">${allDone ? '🏆' : '🔒'}</div>
                <div style="font-weight: 700; color: ${allDone ? 'var(--neon-gold)' : '#888'};">
                    ${allDone ? 'STATUS: MAHA KARYA JUARA SEJATI' : `TOTAL PROGRES: ${state.idCompletedLevels.length + state.enCompletedLevels.length} / 200 LEVEL`}
                </div>
            `;
            if (allDone) triggerFireworks();
        }
    }

    // ==========================================
    // 20. PROFILE & AVATAR MODAL
    // ==========================================
    function initProfileModal() {
        const modal = document.getElementById('modal-profile');
        const openBtn = document.getElementById('btn-open-profile');
        const closeBtn = document.getElementById('btn-close-profile-modal');
        const nameInput = document.getElementById('profile-name-input');
        const avatarGrid = document.getElementById('avatar-selection-grid');
        const saveBtn = document.getElementById('btn-save-profile');
        let chosenAvatar = state.avatar;

        window.__setChosenAvatar = function(av) {
            chosenAvatar = av;
        };

        function populateProfileStats() {
            const totalIdLevels = state.idCompletedLevels ? state.idCompletedLevels.length : 0;
            const totalEnLevels = state.enCompletedLevels ? state.enCompletedLevels.length : 0;
            const totalPct = Math.round((totalIdLevels + totalEnLevels) / 200 * 100);
            const vaultCount = ((state.discoveredWordsId || []).length) + ((state.discoveredWordsEn || []).length);
            const activeLvl = currentLevelNumber || 1;

            const el = (id) => document.getElementById(id);
            if (el('pstat-words-total')) el('pstat-words-total').textContent = state.wordsFoundTotal || 0;
            if (el('pstat-id-level'))   el('pstat-id-level').textContent   = totalIdLevels + ' / 100';
            if (el('pstat-en-level'))   el('pstat-en-level').textContent   = totalEnLevels + ' / 100';
            if (el('pstat-total-pct'))  el('pstat-total-pct').textContent  = totalPct + '%';
            if (el('pstat-gems'))       el('pstat-gems').textContent       = state.gems || 0;
            if (el('pstat-vault'))      el('pstat-vault').textContent      = vaultCount;
            if (el('pstat-active-lvl')) el('pstat-active-lvl').textContent = 'Lv.' + activeLvl;
            if (el('pstat-title'))      el('pstat-title').textContent      = state.title || 'Penjelajah Kata';
        }

        openBtn.addEventListener('click', () => {
            nameInput.value = state.playerName;
            chosenAvatar = state.avatar;
            avatarGrid.innerHTML = '';

            AVATAR_LIST.forEach(av => {
                const item = document.createElement('div');
                item.className = `avatar-choice ${chosenAvatar === av.icon ? 'selected' : ''}`;
                item.innerHTML = `<span class="avatar-icon">${av.icon}</span><span class="avatar-label">${av.label}</span>`;
                item.addEventListener('click', () => {
                    avatarGrid.querySelectorAll('.avatar-choice').forEach(c => c.classList.remove('selected'));
                    item.classList.add('selected');
                    chosenAvatar = av.icon;
                    state.avatar = av.icon;
                });
                avatarGrid.appendChild(item);
            });

            populateProfileStats();
            modal.classList.add('show');
            const card = modal.querySelector('.custom-modal-card');
            if (card) card.scrollTop = 0;
        });

        closeBtn.addEventListener('click', () => {
            if (nameInput) nameInput.blur();
            modal.classList.remove('show');
        });

        if (nameInput) {
            nameInput.addEventListener('keydown', (e) => {
                const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
                if (e.key === 'Enter' || e.keyCode === 13 || e.which === 13 || (isTouchDevice && (e.key === 'Tab' || e.keyCode === 9))) {
                    e.preventDefault();
                    nameInput.blur();
                }
            });
        }

        saveBtn.addEventListener('click', () => {
            const rawVal = nameInput.value;
            const newName = rawVal ? rawVal.trim() : '';
            if (!newName) {
                CustomUI.toast('Silakan masukkan nama kamu terlebih dahulu!', 'error');
                nameInput.focus();
                return;
            }
            if (nameInput) nameInput.blur();
            state.playerName = newName; // Strictly preserve exact casing as typed by the player
            state.avatar = chosenAvatar || state.avatar;
            state.hasVisited = true;
            saveState();
            updateHeaderUI();
            modal.classList.remove('show');
            CustomUI.toast(`Profil berhasil disimpan! Halo, ${state.playerName}!`, 'success');
        });

        document.getElementById('btn-reset-data').addEventListener('click', async () => {
            const ok = await CustomUI.confirm('Apakah kamu yakin ingin mereset seluruh progres permainan? Semua pencapaian dan Gems akan kembali ke awal.', 'Peringatan Reset Progres', '⚠️');
            if (ok) {
                localStorage.removeItem(STORAGE_KEY);
                location.reload();
            }
        });
    }

    // ==========================================
    // 21. TUTORIAL & CARA BERMAIN MODAL
    // ==========================================
    function initTutorialModal() {
        const modal = document.getElementById('modal-tutorial');
        const openBtn = document.getElementById('nav-btn-tutorial');
        const closeBtn = document.getElementById('btn-close-tutorial-modal');
        const okBtn = document.getElementById('btn-close-tutorial-ok');

        if (!modal) return;
        if (openBtn) {
            openBtn.addEventListener('click', () => {
                Sound.playSelect();
                modal.classList.add('show');
            });
        }
        if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.remove('show'));
        if (okBtn) okBtn.addEventListener('click', () => modal.classList.remove('show'));
    }

    // ==========================================
    // 21. FULLSCREEN TOGGLE & KEYBOARD ENGINE
    // ==========================================
    function initFullscreen() {
        const btn = document.getElementById('btn-toggle-fullscreen');
        if (!btn) return;

        btn.addEventListener('click', toggleFullscreen);

        const updateFSState = () => {
            const isFS = !!document.fullscreenElement;
            const icon = btn.querySelector('.fs-icon');
            const text = btn.querySelector('.fs-text');
            if (icon) icon.textContent = isFS ? '🗗' : '⛶';
            if (text) text.textContent = isFS ? 'Exit Full' : 'Fullscreen';
            btn.setAttribute('title', isFS ? 'Keluar Layar Penuh (Exit Fullscreen)' : 'Layar Penuh (Fullscreen)');
        };

        document.addEventListener('fullscreenchange', updateFSState);
        document.addEventListener('webkitfullscreenchange', updateFSState);
    }

    function toggleFullscreen() {
        Sound.playSelect();
        if (!document.fullscreenElement) {
            const el = document.documentElement;
            if (el.requestFullscreen) {
                el.requestFullscreen().catch(() => {
                    CustomUI.toast('Izin fullscreen tidak diizinkan oleh browser.', 'info');
                });
            } else if (el.webkitRequestFullscreen) {
                el.webkitRequestFullscreen();
            } else if (el.msRequestFullscreen) {
                el.msRequestFullscreen();
            }
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen().catch(() => {});
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else if (document.msExitFullscreen) {
                document.msExitFullscreen();
            }
        }
    }

    function initKeyboardControls() {
        window.addEventListener('keydown', (e) => {
            if (isBreakLocked()) return;
            const modalOverlay = document.getElementById('custom-modal-overlay');
            const profileModal = document.getElementById('modal-profile');
            if (modalOverlay && modalOverlay.classList.contains('show')) return;
            if (profileModal && profileModal.classList.contains('show')) return;

            // In Word Connect View
            if (views.game && views.game.classList.contains('active')) {
                const svg = document.getElementById('wheel-svg');
                const preview = document.getElementById('current-word-preview');
                if (e.key === 'Backspace') {
                    e.preventDefault();
                    clearLastSelectedLetter(svg, preview);
                } else if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    submitCurrentFormedWord(svg, preview);
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    clearWheelSelection(svg, preview);
                } else if (e.key.length === 1 && /[a-zA-Z]/.test(e.key)) {
                    const pressed = e.key.toUpperCase();
                    const availableNode = letterNodes.find(n => n.letter === pressed && !selectedLetters.includes(n));
                    if (availableNode) {
                        e.preventDefault();
                        handleNodeTap(availableNode, svg, preview);
                    }
                }
            } else if (views.speedrun && views.speedrun.classList.contains('active')) {
                const svg = document.getElementById('speedrun-wheel-svg');
                const preview = document.getElementById('speedrun-word-preview');
                if (e.key === 'Backspace') {
                    e.preventDefault();
                    clearLastSelectedLetter(svg, preview);
                } else if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    submitCurrentFormedWord(svg, preview);
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    clearWheelSelection(svg, preview);
                } else if (e.key.length === 1 && /[a-zA-Z]/.test(e.key)) {
                    const pressed = e.key.toUpperCase();
                    const availableNode = letterNodes.find(n => n.letter === pressed && !selectedLetters.includes(n));
                    if (availableNode) {
                        e.preventDefault();
                        handleNodeTap(availableNode, svg, preview);
                    }
                }
            } else if (views.tebakGambar && views.tebakGambar.classList.contains('active')) {
                const input = document.getElementById('tebak-user-input');
                if (e.key === 'Enter') {
                    e.preventDefault();
                    submitTebakGambarAnswer();
                } else if (document.activeElement !== input) {
                    if (e.key.length === 1 && /[a-zA-Z0-9 ]/.test(e.key)) {
                        input.value += e.key.toUpperCase();
                        Sound.playSelect();
                    } else if (e.key === 'Backspace') {
                        e.preventDefault();
                        input.value = input.value.slice(0, -1);
                        Sound.playSelect();
                    }
                }
            }
        });
    }

    // ==========================================
    // 22. AUTOMATIC LANDSCAPE ENFORCEMENT & DEVICE ROTATE TRIGGER (Point 10)
    // ==========================================
    function initOrientationEnforcer() {
        const overlay = document.getElementById('landscape-warning-overlay');
        const rotateBtn = document.getElementById('btn-force-landscape');
        if (!overlay) return;

        function checkOrientation() {
            const isPortrait = window.innerHeight > window.innerWidth;
            if (isPortrait) {
                overlay.classList.add('active');
            } else {
                overlay.classList.remove('active');
            }
        }

        async function triggerRotateToLandscape() {
            try {
                // Step 1: Request Fullscreen if supported (Required by mobile Chrome to allow orientation locking)
                const docEl = document.documentElement;
                if (!document.fullscreenElement && !document.webkitFullscreenElement) {
                    if (docEl.requestFullscreen) {
                        await docEl.requestFullscreen().catch(() => {});
                    } else if (docEl.webkitRequestFullscreen) {
                        await docEl.webkitRequestFullscreen().catch(() => {});
                    } else if (docEl.msRequestFullscreen) {
                        await docEl.msRequestFullscreen().catch(() => {});
                    }
                }

                // Step 2: Lock orientation to landscape
                if (screen.orientation && typeof screen.orientation.lock === 'function') {
                    await screen.orientation.lock('landscape');
                } else if (screen.lockOrientation) {
                    screen.lockOrientation('landscape');
                } else if (screen.webkitLockOrientation) {
                    screen.webkitLockOrientation('landscape');
                } else if (screen.mozLockOrientation) {
                    screen.mozLockOrientation('landscape');
                } else if (screen.msLockOrientation) {
                    screen.msLockOrientation('landscape');
                }
            } catch (err) {
                console.warn('Orientation lock notice:', err);
                CustomUI.toast('Silakan putar HP Anda ke posisi mendatar (aktifkan Rotasi Otomatis layar HP).', 'info');
            }
            checkOrientation();
        }

        if (rotateBtn) {
            rotateBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                triggerRotateToLandscape();
            });
        }
        overlay.addEventListener('click', () => {
            triggerRotateToLandscape();
        });

        window.addEventListener('resize', checkOrientation);
        window.addEventListener('orientationchange', checkOrientation);
        checkOrientation();
    }

    // ==========================================
    // 23. INITIALIZATION & EVENT WIRING
    // ==========================================
    function init() {
        loadState();
        initFullscreen();
        initOrientationEnforcer();
        initKeyboardControls();
        initAmbientParticles();
        initOnlineRewardTimer();
        initPlaytimeLimitSystem();
        initBoosters();
        initProfileModal();
        initTutorialModal();
        initTebakGambar();

        // Navigation
        document.getElementById('btn-home-logo').addEventListener('click', () => switchView('lobby'));
        document.getElementById('nav-btn-play').addEventListener('click', () => {
            renderLevelSelector();
            switchView('selector');
        });
        document.getElementById('nav-btn-speedrun').addEventListener('click', startSpeedRunMode);
        document.getElementById('nav-btn-tebak-gambar').addEventListener('click', loadTebakGambar);
        document.getElementById('nav-btn-daily-quiz').addEventListener('click', loadDailyQuiz);
        document.getElementById('nav-btn-archive').addEventListener('click', () => {
            renderBackgroundArchive();
            switchView('archive');
        });
        document.getElementById('nav-btn-certificates').addEventListener('click', () => {
            renderCertificate('id');
            switchView('certificates');
        });

        // Back Buttons with Custom Confirm (Zero native browser dialogs)
        document.getElementById('btn-back-from-selector').addEventListener('click', () => switchView('lobby'));
        document.getElementById('btn-back-from-game').addEventListener('click', async () => {
        const ok = await CustomUI.confirm('Kembali ke Menu Utama? Progres level tersimpan.', 'Kembali ke Menu', '🏠');
            if (ok) switchView('lobby');
        });
        document.getElementById('btn-back-from-speedrun').addEventListener('click', () => {
            clearInterval(speedrunTimerInterval);
            switchView('lobby');
        });
        document.getElementById('btn-back-from-tebak').addEventListener('click', () => switchView('lobby'));
        document.getElementById('btn-back-from-quiz').addEventListener('click', () => switchView('lobby'));
        document.getElementById('btn-back-from-archive').addEventListener('click', () => switchView('lobby'));
        document.getElementById('btn-back-from-cert').addEventListener('click', () => switchView('lobby'));

        // Language Tabs in Selector
        document.getElementById('tab-lang-id').addEventListener('click', () => {
            document.getElementById('tab-lang-id').classList.add('active');
            document.getElementById('tab-lang-en').classList.remove('active');
            currentLanguage = 'id';
            renderLevelSelector();
        });
        document.getElementById('tab-lang-en').addEventListener('click', () => {
            document.getElementById('tab-lang-en').classList.add('active');
            document.getElementById('tab-lang-id').classList.remove('active');
            currentLanguage = 'en';
            renderLevelSelector();
        });

        // Separated Archive Language Tabs
        document.getElementById('tab-archive-id').addEventListener('click', () => {
            document.getElementById('tab-archive-id').classList.add('active');
            document.getElementById('tab-archive-en').classList.remove('active');
            activeArchiveTab = 'id';
            renderBackgroundArchive();
        });
        document.getElementById('tab-archive-en').addEventListener('click', () => {
            document.getElementById('tab-archive-en').classList.add('active');
            document.getElementById('tab-archive-id').classList.remove('active');
            activeArchiveTab = 'en';
            renderBackgroundArchive();
        });

        // Certificate Tabs
        document.getElementById('btn-show-cert-id').addEventListener('click', (e) => {
            document.querySelectorAll('#view-certificates .lang-tab').forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            renderCertificate('id');
        });
        document.getElementById('btn-show-cert-en').addEventListener('click', (e) => {
            document.querySelectorAll('#view-certificates .lang-tab').forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            renderCertificate('en');
        });
        document.getElementById('btn-show-cert-grand').addEventListener('click', (e) => {
            document.querySelectorAll('#view-certificates .lang-tab').forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            renderCertificate('grand');
        });


        // Gudang Kata navigation wiring
        var btnGudangKataMenu = document.getElementById('nav-btn-gudang-kata');
        if (btnGudangKataMenu) {
            btnGudangKataMenu.addEventListener('click', function() {
                activeGudangTab = 'id';
                var ti = document.getElementById('tab-gudang-id');
                var te = document.getElementById('tab-gudang-en');
                if (ti) ti.classList.add('active');
                if (te) te.classList.remove('active');
                renderGudangKata();
                switchView('gudangKata');
            });
        }
        var btnProfStats = document.getElementById('nav-btn-profile-stats');
        if (btnProfStats) {
            btnProfStats.addEventListener('click', function() {
                var pb = document.getElementById('btn-open-profile');
                if (pb) pb.click();
            });
        }
        var btnBackGudang = document.getElementById('btn-back-from-gudang');
        if (btnBackGudang) btnBackGudang.addEventListener('click', function() { switchView('lobby'); });
        var tabGudId = document.getElementById('tab-gudang-id');
        if (tabGudId) {
            tabGudId.addEventListener('click', function() {
                tabGudId.classList.add('active');
                var te2 = document.getElementById('tab-gudang-en');
                if (te2) te2.classList.remove('active');
                activeGudangTab = 'id';
                renderGudangKata();
            });
        }
        var tabGudEn = document.getElementById('tab-gudang-en');
        if (tabGudEn) {
            tabGudEn.addEventListener('click', function() {
                tabGudEn.classList.add('active');
                var ti2 = document.getElementById('tab-gudang-id');
                if (ti2) ti2.classList.remove('active');
                activeGudangTab = 'en';
                renderGudangKata();
            });
        }
        var gudSearchInp = document.getElementById('gudang-search-input');
        if (gudSearchInp) gudSearchInp.addEventListener('input', renderGudangKata);
        var gudSearchClr = document.getElementById('btn-gudang-search-clear');
        if (gudSearchClr) {
            gudSearchClr.addEventListener('click', function() {
                var inp = document.getElementById('gudang-search-input');
                if (inp) { inp.value = ''; renderGudangKata(); }
            });
        }

        updateHeaderUI();
        checkFirstTimeVisitor();
    }

    function checkFirstTimeVisitor() {
        if (!state.hasVisited) {
            const modal = document.getElementById('modal-profile');
            if (!modal) return;
            const nameInput = document.getElementById('profile-name-input');
            const avatarGrid = document.getElementById('avatar-selection-grid');
            if (nameInput) {
                nameInput.value = '';
                nameInput.placeholder = 'Ketik namamu di sini...';
            }
            if (avatarGrid) {
                avatarGrid.innerHTML = '';
                AVATAR_LIST.forEach(av => {
                    const item = document.createElement('div');
                    item.className = `avatar-choice ${state.avatar === av.icon ? 'selected' : ''}`;
                    item.innerHTML = `<span class="avatar-icon">${av.icon}</span><span class="avatar-label">${av.label}</span>`;
                    item.addEventListener('click', () => {
                        avatarGrid.querySelectorAll('.avatar-choice').forEach(c => c.classList.remove('selected'));
                        item.classList.add('selected');
                        state.avatar = av.icon;
                        if (typeof window.__setChosenAvatar === 'function') {
                            window.__setChosenAvatar(av.icon);
                        }
                    });
                    avatarGrid.appendChild(item);
                });
            }
            setTimeout(() => {
                CustomUI.alert(
                    'Halo Penjelajah Kata! 👋\n\nSelamat datang di Vocab Arcade! Karena kamu baru pertama kali membuka web ini, silakan masukkan namamu dan pilih avatar karakter untuk memulai!',
                    'Pemain Baru Terdeteksi',
                    '🎮'
                ).then(() => {
                    modal.classList.add('show');
                    const card = modal.querySelector('.custom-modal-card');
                    if (card) card.scrollTop = 0;
                    if (nameInput) nameInput.focus();
                });
            }, 350);
        }
    }


    // ==========================================
    // GUDANG KATA BILINGUAL - WORD VAULT SYSTEM
    // ==========================================
    var activeGudangTab = 'id';

    function getAllWordsForLang(lang) {
        var levels = GAME_LEVELS[lang];
        var wordMap = {};
        levels.forEach(function(lvl) {
            lvl.targets.forEach(function(w) {
                if (!wordMap[w]) {
                    wordMap[w] = (lvl.definitions && lvl.definitions[w])
                        ? lvl.definitions[w]
                        : (lang === 'id' ? 'Kosa kata Bahasa Indonesia.' : 'English vocabulary word.');
                }
            });
        });
        return wordMap;
    }

    function renderGudangKata() {
        var tab = activeGudangTab;
        var allWords = getAllWordsForLang(tab);
        var allWordsId = getAllWordsForLang('id');
        var allWordsEn = getAllWordsForLang('en');
        var discovered = tab === 'id' ? state.discoveredWordsId : state.discoveredWordsEn;
        var searchEl = document.getElementById('gudang-search-input');
        var searchVal = searchEl ? searchEl.value.toUpperCase().trim() : '';

        var totalTargetPerLang = 400;
        var discCount = discovered ? discovered.length : 0;
        var isMastered = discCount >= totalTargetPerLang;

        var elDisc = document.getElementById('gudang-stat-discovered');
        var elTotal = document.getElementById('gudang-stat-total');
        var elBar = document.getElementById('gudang-progress-bar');
        var elPct = document.getElementById('gudang-stat-percent');
        var elCountId = document.getElementById('gudang-tab-count-id');
        var elCountEn = document.getElementById('gudang-tab-count-en');
        var headerPanel = document.querySelector('.gudang-header-panel');

        if (elDisc) elDisc.textContent = discCount;
        if (elTotal) elTotal.textContent = isMastered ? '400' : '???';

        if (isMastered) {
            if (elPct) elPct.textContent = '400/400 (100% Master)';
            if (elBar) elBar.style.width = '100%';
            if (headerPanel) headerPanel.classList.add('gudang-gold-mastery');
        } else {
            var pct = Math.min(99, Math.round((discCount / totalTargetPerLang) * 100));
            if (elPct) elPct.textContent = pct + '% Terbuka';
            if (elBar) elBar.style.width = pct + '%';
            if (headerPanel) headerPanel.classList.remove('gudang-gold-mastery');
        }

        var idCount = (state.discoveredWordsId || []).length;
        var enCount = (state.discoveredWordsEn || []).length;
        if (elCountId) elCountId.textContent = idCount >= 400 ? '400/400' : (idCount + '/???');
        if (elCountEn) elCountEn.textContent = enCount >= 400 ? '400/400' : (enCount + '/???');

        var grid = document.getElementById('gudang-words-grid');
        if (!grid) return;
        grid.innerHTML = '';

        var entries = Object.entries(allWords);
        var rendered = 0;

        entries.forEach(function(entry) {
            var word = entry[0];
            var def = entry[1];
            var isDiscovered = discovered.includes(word);

            if (searchVal) {
                if (isDiscovered) {
                    var matches = word.toUpperCase().includes(searchVal) || def.toUpperCase().includes(searchVal);
                    if (!matches) return;
                } else {
                    return;
                }
            }

            rendered++;
            var card = document.createElement('div');
            card.className = 'gudang-word-card' + (isDiscovered ? '' : ' locked');

            if (isDiscovered) {
                card.innerHTML =
                    '<div class="gudang-card-top">' +
                        '<span class="gudang-card-word">' + word + '</span>' +
                        '<button class="gudang-audio-btn" title="Dengarkan Pelafalan">&#x1F50A;</button>' +
                    '</div>' +
                    '<p class="gudang-card-def">' + def + '</p>' +
                    '<span class="gudang-card-badge">&#x2713; Ditemukan</span>';
                (function(w, d, t) {
                    card.addEventListener('click', function() {
                        Sound.speak(w, t);
                        showCenteredPopup(w, d);
                    });
                    card.querySelector('.gudang-audio-btn').addEventListener('click', function(e) {
                        e.stopPropagation();
                        Sound.speak(w, t);
                    });
                })(word, def, tab);
            } else {
                card.innerHTML =
                    '<div class="gudang-card-top">' +
                        '<span class="gudang-card-word" style="letter-spacing:6px;opacity:0.4;">? ? ?</span>' +
                        '<span style="font-size:1.2rem;opacity:0.5;">&#x1F512;</span>' +
                    '</div>' +
                    '<p class="gudang-card-def" style="color:var(--text-secondary);font-style:italic;">Temukan kata ini dalam permainan untuk membuka definisinya!</p>' +
                    '<span class="gudang-card-badge locked-badge">Terkunci</span>';
            }
            grid.appendChild(card);
        });

        if (rendered === 0) {
            grid.innerHTML = '<p style="text-align:center;color:var(--text-secondary);padding:40px;grid-column:1/-1;">' +
                (searchVal ? 'Tidak ada hasil yang cocok dengan pencarian.' : 'Belum ada kata yang ditemukan untuk bahasa ini. Mainkan level terlebih dahulu!') +
                '</p>';
        }
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
