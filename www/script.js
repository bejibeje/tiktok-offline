document.addEventListener("DOMContentLoaded", () => {
  const splashScreen = document.getElementById("splashScreen");
  const tiktokLoader = document.getElementById("tiktokLoader");

  const startTikTokLoader = (durationMs = 1200) => {
    if (!tiktokLoader) return;
    tiktokLoader.classList.remove("hidden", "fade-out");

    setTimeout(() => {
      tiktokLoader.classList.add("fade-out");
      setTimeout(() => {
        tiktokLoader.classList.add("hidden");
      }, 150);
    }, durationMs);
  };

  if (splashScreen) {
    setTimeout(() => {
      // Aktifkan loader 2 lingkaran di bawah splash sebelum splash memudar
      if (tiktokLoader) {
        tiktokLoader.classList.remove("hidden", "fade-out");
      }

      splashScreen.classList.add("fade-out");

      setTimeout(() => {
        splashScreen.classList.add("hidden");

        // Mulai hitung durasi loader 2 lingkaran setelah splash benar-benar hilang
        if (tiktokLoader) {
          setTimeout(() => {
            tiktokLoader.classList.add("fade-out");
            setTimeout(() => {
              tiktokLoader.classList.add("hidden");
            }, 150);
          }, 2100);
        }
      }, 120);
    }, 2100);
  } else {
    startTikTokLoader(1200);
  }
  const appShell = document.querySelector(".app-shell");
  const topTabButtons = document.querySelectorAll(".tab-btn");
  const bottomNavButtons = document.querySelectorAll(".nav-item");
  const liveActionButtons = document.querySelectorAll(".live-btn");
  const profileRefreshButtons = document.querySelectorAll("[data-profile-refresh]");
  const statButtons = document.querySelectorAll(".stat-item");
  const profileSubtabs = document.querySelectorAll(".profile-subtab");
  const drawerMenuItems = document.querySelectorAll("[data-drawer-page]");

  const mainContent = document.getElementById("mainContent");
  const feedHeader = document.getElementById("feedHeader");
  const searchTopbar = document.getElementById("searchTopbar");
  const openSearchBtn = document.getElementById("openSearchBtn");
  const searchBackBtn = document.getElementById("searchBackBtn");
  const searchForm = document.getElementById("searchForm");
  const searchInput = document.getElementById("searchInput");

  const profileTopbar = document.getElementById("profileTopbar");
  const subpageTopbar = document.getElementById("subpageTopbar");
  const subpageTitle = document.getElementById("subpageTitle");
  const subpageBackBtn = document.getElementById("subpageBackBtn");
  const openDrawerBtn = document.getElementById("openDrawerBtn");
  const rightDrawer = document.getElementById("rightDrawer");
  const drawerBackdrop = document.getElementById("drawerBackdrop");

  const profileView = document.getElementById("profileView");
  const offlineState = document.getElementById("offlineState");
  const profileOfflineState = document.getElementById("profileOfflineState");
  const refreshSpinner = document.getElementById("refreshSpinner");

  let currentMode = "feed"; // "feed" | "search-input" | "search-result" | "blank-nav" | "profile" | "subpage"
  let activeSubpageName = "";
  let refreshTimer = null;

  function openDrawer() {
    if (!rightDrawer || !drawerBackdrop) return;
    rightDrawer.classList.add("open");
    rightDrawer.setAttribute("aria-hidden", "false");
    drawerBackdrop.classList.add("open");
    drawerBackdrop.setAttribute("aria-hidden", "false");
  }

  function closeDrawer() {
    if (!rightDrawer || !drawerBackdrop) return;
    rightDrawer.classList.remove("open");
    rightDrawer.setAttribute("aria-hidden", "true");
    drawerBackdrop.classList.remove("open");
    drawerBackdrop.setAttribute("aria-hidden", "true");
  }

  /**
   * Menerapkan tampilan sesuai mode:
   * - "feed": header atas Beranda + tampilan offline utama
   * - "search-input": header pencarian (tombol '<', input, tombol 'Cari') + area blank putih siap ketik
   * - "search-result": header pencarian (tombol '<', input tetap berisi teks pencarian, tombol 'Cari') + tampilan "Tidak ada koneksi internet"
   * - "blank-nav": tanpa header atas (untuk Toko, Tambah, Kotak Masuk) + tampilan offline utama
   * - "profile": header profil + halaman profil + offline di bagian bawah
   * - "subpage": header sub-halaman dengan tombol '<' + tampilan offline utama
   */
  function applyMode(mode, titleText = "") {
    currentMode = mode;

    if (!mainContent || !feedHeader || !searchTopbar || !profileTopbar || !subpageTopbar || !profileView || !offlineState) {
      return;
    }

    feedHeader.classList.add("hidden");
    searchTopbar.classList.add("hidden");
    profileTopbar.classList.add("hidden");
    subpageTopbar.classList.add("hidden");
    profileView.classList.add("hidden");
    offlineState.classList.add("hidden");
    mainContent.classList.remove("is-profile-mode", "is-content-blank");

    if (mode === "profile") {
      profileTopbar.classList.remove("hidden");
      profileView.classList.remove("hidden");
      mainContent.classList.add("is-profile-mode");
    } else if (mode === "subpage") {
      activeSubpageName = titleText;
      if (subpageTitle) {
        subpageTitle.textContent = titleText;
      }
      subpageTopbar.classList.remove("hidden");
      offlineState.classList.remove("hidden");
    } else if (mode === "search-input") {
      searchTopbar.classList.remove("hidden");
      mainContent.classList.add("is-content-blank");
    } else if (mode === "search-result") {
      searchTopbar.classList.remove("hidden");
      offlineState.classList.remove("hidden");
    } else if (mode === "blank-nav") {
      offlineState.classList.remove("hidden");
    } else {
      feedHeader.classList.remove("hidden");
      offlineState.classList.remove("hidden");
    }
  }

  /**
   * Menjalankan refresh:
   * - fullBlank = true: seluruh layar (termasuk header) blank putih selama 1700ms + ikon refresh
   * - contentBlank = true: hanya area konten yang blank putih selama 1700ms (header atas & bawah tetap tampil)
   * - contentOnly = true: refresh ringan pada area konten di bawah tab profil
   */
  function runRefresh(targetMode, options = {}) {
    const {
      fullBlank = false,
      contentBlank = false,
      contentOnly = false,
      subpageTitleText = ""
    } = options;

    if (!refreshSpinner || !mainContent || !appShell) return;

    if (refreshTimer !== null) {
      clearTimeout(refreshTimer);
    }

    appShell.classList.remove("is-full-blank");
    mainContent.classList.remove("is-page-blank", "is-content-blank");
    if (offlineState) offlineState.classList.remove("is-refreshing");
    if (profileOfflineState) profileOfflineState.classList.remove("is-refreshing");

    if (fullBlank) {
      appShell.classList.add("is-full-blank");
      refreshSpinner.classList.add("visible");

      refreshTimer = setTimeout(() => {
        applyMode(targetMode, subpageTitleText);
        appShell.classList.remove("is-full-blank");
        refreshSpinner.classList.remove("visible");
        refreshTimer = null;
      }, 1700);
      return;
    }

    if (contentBlank) {
      applyMode(targetMode, subpageTitleText);
      mainContent.classList.add("is-content-blank");
      refreshSpinner.classList.add("visible");

      refreshTimer = setTimeout(() => {
        mainContent.classList.remove("is-content-blank");
        refreshSpinner.classList.remove("visible");
        refreshTimer = null;
      }, 1700);
      return;
    }

    if (contentOnly && currentMode === "profile" && profileOfflineState) {
      profileOfflineState.classList.add("is-refreshing");
    }
    refreshSpinner.classList.add("visible");

    refreshTimer = setTimeout(() => {
      applyMode(targetMode, subpageTitleText);
      refreshSpinner.classList.remove("visible");
      if (profileOfflineState) {
        profileOfflineState.classList.remove("is-refreshing");
      }
      refreshTimer = null;
    }, 1700);
  }

  function setActiveTopTab(selectedBtn) {
    topTabButtons.forEach((btn) => {
      btn.classList.remove("active");
      btn.removeAttribute("aria-current");
    });

    selectedBtn.classList.add("active");
    selectedBtn.setAttribute("aria-current", "page");

    selectedBtn.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center"
    });
  }

  function setActiveBottomNav(selectedBtn) {
    bottomNavButtons.forEach((btn) => {
      btn.classList.remove("active");
      btn.removeAttribute("aria-current");
    });

    selectedBtn.classList.add("active");
    selectedBtn.setAttribute("aria-current", "page");
  }

  function setActiveProfileSubtab(selectedSubtab) {
    profileSubtabs.forEach((tab) => {
      tab.classList.remove("active");
      tab.setAttribute("aria-selected", "false");
    });

    selectedSubtab.classList.add("active");
    selectedSubtab.setAttribute("aria-selected", "true");
  }

  // Buka kolom pencarian saat ikon kaca pembesar di header Beranda diklik
  if (openSearchBtn) {
    openSearchBtn.addEventListener("click", () => {
      applyMode("search-input");
      if (searchInput) {
        searchInput.focus();
      }
    });
  }

  // Tombol '<' di kiri kolom pencarian -> kembali ke Beranda dengan refresh blank 1700ms
  if (searchBackBtn) {
    searchBackBtn.addEventListener("click", () => {
      const homeNav = document.querySelector('.nav-item[data-nav="Beranda"]');
      if (homeNav) {
        setActiveBottomNav(homeNav);
      }
      runRefresh("feed", { fullBlank: true });
    });
  }

  // Submit / edit pencarian (klik 'Cari' atau tekan Enter) -> blank putih 1700ms + ikon refresh, lalu tampil "Tidak ada koneksi internet" dengan inputan dipertahankan
  if (searchForm) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (searchInput) {
        searchInput.blur();
      }
      runRefresh("search-result", { fullBlank: true });
    });
  }

  // Menu navigasi atas di Beranda
  topTabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const wasOutsideFeed = currentMode !== "feed";
      setActiveTopTab(button);
      runRefresh("feed", { fullBlank: wasOutsideFeed, contentBlank: !wasOutsideFeed });
    });
  });

  // Tombol LIVE di header Beranda
  liveActionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      runRefresh("feed", { contentBlank: true });
    });
  });

  // Tombol di header profil -> blank putih penuh 1700ms + icon refresh
  profileRefreshButtons.forEach((button) => {
    button.addEventListener("click", () => {
      runRefresh("profile", { fullBlank: true });
    });
  });

  // Tombol garis tiga -> buka menu geser dari kanan
  if (openDrawerBtn) {
    openDrawerBtn.addEventListener("click", () => {
      openDrawer();
    });
  }

  if (drawerBackdrop) {
    drawerBackdrop.addEventListener("click", () => {
      closeDrawer();
    });
  }

  // Klik salah satu menu di dalam drawer -> tutup drawer, blank + refresh 1700ms, lalu ke halaman kosong "Tidak ada koneksi internet"
  drawerMenuItems.forEach((item) => {
    item.addEventListener("click", () => {
      const pageTitle = item.getAttribute("data-drawer-page") || "";
      closeDrawer();
      runRefresh("subpage", {
        fullBlank: true,
        subpageTitleText: pageTitle
      });
    });
  });

  // Tombol '<' di kiri atas sub-halaman -> kembali ke menu garis tiga (drawer)
  if (subpageBackBtn) {
    subpageBackBtn.addEventListener("click", () => {
      applyMode("profile");
      openDrawer();
    });
  }

  // Statistik profil -> refresh area konten profil
  statButtons.forEach((button) => {
    button.addEventListener("click", () => {
      runRefresh("profile", { contentOnly: true });
    });
  });

  // 4 Subtab profil -> refresh area konten di bawah tab saja
  profileSubtabs.forEach((subtab) => {
    subtab.addEventListener("click", () => {
      setActiveProfileSubtab(subtab);
      runRefresh("profile", { contentOnly: true });
    });
  });

  // Navigasi bawah (Beranda, Toko, Tambah, Kotak Masuk, Profil)
  bottomNavButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const navName = button.getAttribute("data-nav");
      let targetMode = "feed";
      let isBlankTransition = false;

      if (navName === "Profil") {
        targetMode = "profile";
        isBlankTransition = currentMode !== "profile";
      } else if (navName === "Toko" || navName === "Tambah" || navName === "Kotak Masuk") {
        targetMode = "blank-nav";
        isBlankTransition = true;
      } else {
        targetMode = "feed";
        isBlankTransition = currentMode !== "feed";
      }

      closeDrawer();
      setActiveBottomNav(button);
      runRefresh(targetMode, {
        fullBlank: isBlankTransition,
        contentBlank: !isBlankTransition
      });
    });
  });

  // Posisikan tab aktif awal ("Saran") agar terlihat penuh saat dibuka
  const initialActiveTab = document.querySelector(".tab-btn.active");
  if (initialActiveTab) {
    initialActiveTab.scrollIntoView({
      behavior: "auto",
      block: "nearest",
      inline: "end"
    });
  }
});
