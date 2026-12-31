// Shared page behaviour: frosted header on scroll, back-to-top button, reveal-on-scroll, the list of games.
(function () {
  var top = document.getElementById("top");
  var toTop = document.getElementById("to-top");
  var onScroll = function () {
    top.classList.toggle("scrolled", window.scrollY > 24);
    toTop.classList.toggle("show", window.scrollY > 600);
  };
  toTop.addEventListener("click", function (e) {
    e.preventDefault();
    window.scrollTo({ top: 0 });
  });
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
// Shows elements when they are scrolled to.
var reveal = (function () {
  if (!("IntersectionObserver" in window)) {
    return function (targets) {
      targets.forEach(function (el) { el.classList.add("in", "play"); });
    };
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add(e.target.id === "wordmark" ? "play" : "in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.25 });
  return function (targets) {
    targets.forEach(function (el) { io.observe(el); });
  };
})();
reveal(document.querySelectorAll(".reveal, #wordmark"));
// The cards of the games, from games.json. A store without a link there says "Coming soon".
(function () {
  var list = document.getElementById("game-list");
  if (!list) return;
  var stores = [
    {
      key: "googlePlay",
      name: "Google Play",
      icon: "M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z"
    },
    {
      key: "appStore",
      name: "App Store",
      icon: "M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"
    }
  ];
  var make = function (tag, attributes, children) {
    var el = document.createElement(tag);
    Object.keys(attributes || {}).forEach(function (key) { el.setAttribute(key, attributes[key]); });
    (children || []).forEach(function (child) { el.append(child); });
    return el;
  };
  var storeButton = function (game, store) {
    var link = game[store.key];
    var button = link
      ? make("a", { class: "store", href: link, target: "_blank", rel: "noopener", title: store.name, "aria-label": "Get " + game.name + " on " + store.name })
      : make("button", { class: "store", type: "button", disabled: "", title: store.name, "aria-label": store.name + ": coming soon" });
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + store.icon + '" /></svg>';
    button.append(make("span", {}, [link ? store.name : "Coming soon"]));
    return button;
  };
  var pageLink = function (kind, label, game) {
    return make("a", { href: "/" + kind + "/" + game.id + "/", target: "_blank", rel: "noopener" }, [label]);
  };
  var card = function (game) {
    var links = [pageLink("privacy", "Privacy", game)];
    if (game.terms) links.push(pageLink("terms", "Terms", game));
    return make("article", { class: "card reveal", id: game.id }, [
      make("div", { class: "card-head" }, [
        make("img", { src: "/assets/games/" + game.id + ".png", alt: game.name + " app icon", width: 84, height: 84 }),
        make("div", {}, [
          make("h3", {}, [game.name]),
          make("div", { class: "tags" }, [
            make("span", { class: "tag" }, [game.genre]),
            make("span", { class: game.googlePlay || game.appStore ? "tag live" : "tag" }, [game.status])
          ])
        ])
      ]),
      make("p", {}, [game.text]),
      make("div", { class: "card-foot" }, [
        make("div", { class: "stores" }, stores.map(function (store) { return storeButton(game, store); })),
        make("div", { class: "links" }, links)
      ])
    ]);
  };
  fetch("/assets/games.json")
    .then(function (answer) {
      if (!answer.ok) throw new Error("games.json: " + answer.status);
      return answer.json();
    })
    .then(function (games) {
      var cards = games.map(card);
      list.replaceChildren.apply(list, cards);
      reveal(cards);
      // The cards push the rest of the page down, so go again to the place the address names.
      var target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView({ behavior: "instant" });
    })
    .catch(function (error) {
      console.error(error);
      list.innerHTML = list.querySelector("noscript").textContent;
    });
})();
// Email links: the address is put together only when used, so it never appears in the page source.
(function () {
  var address = function (el) {
    return el.getAttribute("data-mail-user") + "@" + el.getAttribute("data-mail-domain");
  };
  document.querySelectorAll("[data-mail-user]").forEach(function (el) {
    if (el.hasAttribute("data-mail-copy")) {
      var label = el.textContent;
      var timer;
      el.addEventListener("click", function () {
        var done = function (text) {
          el.textContent = text;
          clearTimeout(timer);
          timer = setTimeout(function () { el.textContent = label; }, 2500);
        };
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(address(el)).then(
            function () { done("Copied!"); },
            function () { done(address(el)); }
          );
        } else {
          done(address(el));
        }
      });
      return;
    }
    el.addEventListener("click", function () {
      el.href = "mailto:" + address(el);
    });
  });
})();
