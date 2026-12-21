function Mn(n) {
  if (n === void 0)
    throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
  return n;
}
function cf(n, e) {
  n.prototype = Object.create(e.prototype), n.prototype.constructor = n, n.__proto__ = e;
}
var qt = {
  autoSleep: 120,
  force3D: "auto",
  nullTargetWarn: 1,
  units: {
    lineHeight: ""
  }
}, Ki = {
  duration: 0.5,
  overwrite: !1,
  delay: 0
}, cl, ht, Le, Qt = 1e8, Ce = 1 / Qt, da = Math.PI * 2, op = da / 4, ap = 0, ff = Math.sqrt, lp = Math.cos, up = Math.sin, ot = function(e) {
  return typeof e == "string";
}, $e = function(e) {
  return typeof e == "function";
}, Fn = function(e) {
  return typeof e == "number";
}, fl = function(e) {
  return typeof e > "u";
}, xn = function(e) {
  return typeof e == "object";
}, Rt = function(e) {
  return e !== !1;
}, hl = function() {
  return typeof window < "u";
}, _s = function(e) {
  return $e(e) || ot(e);
}, hf = typeof ArrayBuffer == "function" && ArrayBuffer.isView || function() {
}, bt = Array.isArray, cp = /random\([^)]+\)/g, fp = /,\s*/g, _u = /(?:-?\.?\d|\.)+/gi, df = /[-+=.]*\d+[.e\-+]*\d*[e\-+]*\d*/g, Wr = /[-+=.]*\d+[.e-]*\d*[a-z%]*/g, Io = /[-+=.]*\d+\.?\d*(?:e-|e\+)?\d*/gi, pf = /[+-]=-?[.\d]+/, hp = /[^,'"\[\]\s]+/gi, dp = /^[+\-=e\s\d]*\d+[.\d]*([a-z]*|%)\s*$/i, ze, pn, pa, dl, Kt = {}, qs = {}, gf, mf = function(e) {
  return (qs = ii(e, Kt)) && Nt;
}, pl = function(e, t) {
  return console.warn("Invalid property", e, "set to", t, "Missing plugin? gsap.registerPlugin()");
}, Gi = function(e, t) {
  return !t && console.warn(e);
}, _f = function(e, t) {
  return e && (Kt[e] = t) && qs && (qs[e] = t) || Kt;
}, Hi = function() {
  return 0;
}, pp = {
  suppressEvents: !0,
  isStart: !0,
  kill: !1
}, Fs = {
  suppressEvents: !0,
  kill: !1
}, gp = {
  suppressEvents: !0
}, gl = {}, Un = [], ga = {}, yf, Wt = {}, Lo = {}, yu = 30, Is = [], ml = "", _l = function(e) {
  var t = e[0], r, i;
  if (xn(t) || $e(t) || (e = [e]), !(r = (t._gsap || {}).harness)) {
    for (i = Is.length; i-- && !Is[i].targetTest(t); )
      ;
    r = Is[i];
  }
  for (i = e.length; i--; )
    e[i] && (e[i]._gsap || (e[i]._gsap = new Bf(e[i], r))) || e.splice(i, 1);
  return e;
}, _r = function(e) {
  return e._gsap || _l(en(e))[0]._gsap;
}, vf = function(e, t, r) {
  return (r = e[t]) && $e(r) ? e[t]() : fl(r) && e.getAttribute && e.getAttribute(t) || r;
}, Ft = function(e, t) {
  return (e = e.split(",")).forEach(t) || e;
}, qe = function(e) {
  return Math.round(e * 1e5) / 1e5 || 0;
}, Ve = function(e) {
  return Math.round(e * 1e7) / 1e7 || 0;
}, Kr = function(e, t) {
  var r = t.charAt(0), i = parseFloat(t.substr(2));
  return e = parseFloat(e), r === "+" ? e + i : r === "-" ? e - i : r === "*" ? e * i : e / i;
}, mp = function(e, t) {
  for (var r = t.length, i = 0; e.indexOf(t[i]) < 0 && ++i < r; )
    ;
  return i < r;
}, Ks = function() {
  var e = Un.length, t = Un.slice(0), r, i;
  for (ga = {}, Un.length = 0, r = 0; r < e; r++)
    i = t[r], i && i._lazy && (i.render(i._lazy[0], i._lazy[1], !0)._lazy = 0);
}, yl = function(e) {
  return !!(e._initted || e._startAt || e.add);
}, bf = function(e, t, r, i) {
  Un.length && !ht && Ks(), e.render(t, r, !!(ht && t < 0 && yl(e))), Un.length && !ht && Ks();
}, xf = function(e) {
  var t = parseFloat(e);
  return (t || t === 0) && (e + "").match(hp).length < 2 ? t : ot(e) ? e.trim() : e;
}, Tf = function(e) {
  return e;
}, Gt = function(e, t) {
  for (var r in t)
    r in e || (e[r] = t[r]);
  return e;
}, _p = function(e) {
  return function(t, r) {
    for (var i in r)
      i in t || i === "duration" && e || i === "ease" || (t[i] = r[i]);
  };
}, ii = function(e, t) {
  for (var r in t)
    e[r] = t[r];
  return e;
}, vu = function n(e, t) {
  for (var r in t)
    r !== "__proto__" && r !== "constructor" && r !== "prototype" && (e[r] = xn(t[r]) ? n(e[r] || (e[r] = {}), t[r]) : t[r]);
  return e;
}, Gs = function(e, t) {
  var r = {}, i;
  for (i in e)
    i in t || (r[i] = e[i]);
  return r;
}, Pi = function(e) {
  var t = e.parent || ze, r = e.keyframes ? _p(bt(e.keyframes)) : Gt;
  if (Rt(e.inherit))
    for (; t; )
      r(e, t.vars.defaults), t = t.parent || t._dp;
  return e;
}, yp = function(e, t) {
  for (var r = e.length, i = r === t.length; i && r-- && e[r] === t[r]; )
    ;
  return r < 0;
}, wf = function(e, t, r, i, s) {
  var o = e[i], a;
  if (s)
    for (a = t[s]; o && o[s] > a; )
      o = o._prev;
  return o ? (t._next = o._next, o._next = t) : (t._next = e[r], e[r] = t), t._next ? t._next._prev = t : e[i] = t, t._prev = o, t.parent = t._dp = e, t;
}, xo = function(e, t, r, i) {
  r === void 0 && (r = "_first"), i === void 0 && (i = "_last");
  var s = t._prev, o = t._next;
  s ? s._next = o : e[r] === t && (e[r] = o), o ? o._prev = s : e[i] === t && (e[i] = s), t._next = t._prev = t.parent = null;
}, jn = function(e, t) {
  e.parent && (!t || e.parent.autoRemoveChildren) && e.parent.remove && e.parent.remove(e), e._act = 0;
}, yr = function(e, t) {
  if (e && (!t || t._end > e._dur || t._start < 0))
    for (var r = e; r; )
      r._dirty = 1, r = r.parent;
  return e;
}, vp = function(e) {
  for (var t = e.parent; t && t.parent; )
    t._dirty = 1, t.totalDuration(), t = t.parent;
  return e;
}, ma = function(e, t, r, i) {
  return e._startAt && (ht ? e._startAt.revert(Fs) : e.vars.immediateRender && !e.vars.autoRevert || e._startAt.render(t, !0, i));
}, bp = function n(e) {
  return !e || e._ts && n(e.parent);
}, bu = function(e) {
  return e._repeat ? si(e._tTime, e = e.duration() + e._rDelay) * e : 0;
}, si = function(e, t) {
  var r = Math.floor(e = Ve(e / t));
  return e && r === e ? r - 1 : r;
}, Hs = function(e, t) {
  return (e - t._start) * t._ts + (t._ts >= 0 ? 0 : t._dirty ? t.totalDuration() : t._tDur);
}, To = function(e) {
  return e._end = Ve(e._start + (e._tDur / Math.abs(e._ts || e._rts || Ce) || 0));
}, wo = function(e, t) {
  var r = e._dp;
  return r && r.smoothChildTiming && e._ts && (e._start = Ve(r._time - (e._ts > 0 ? t / e._ts : ((e._dirty ? e.totalDuration() : e._tDur) - t) / -e._ts)), To(e), r._dirty || yr(r, e)), e;
}, Sf = function(e, t) {
  var r;
  if ((t._time || !t._dur && t._initted || t._start < e._time && (t._dur || !t.add)) && (r = Hs(e.rawTime(), t), (!t._dur || fs(0, t.totalDuration(), r) - t._tTime > Ce) && t.render(r, !0)), yr(e, t)._dp && e._initted && e._time >= e._dur && e._ts) {
    if (e._dur < e.duration())
      for (r = e; r._dp; )
        r.rawTime() >= 0 && r.totalTime(r._tTime), r = r._dp;
    e._zTime = -Ce;
  }
}, mn = function(e, t, r, i) {
  return t.parent && jn(t), t._start = Ve((Fn(r) ? r : !r && js(t) && (!e._last || e._last._start >= e._time) ? e._last ? e._last._start : e._time : r || e !== ze ? jt(e, r, t) : e._time) + t._delay), t._end = Ve(t._start + (t.totalDuration() / Math.abs(t.timeScale()) || 0)), wf(e, t, "_first", "_last", e._sort ? "_start" : 0), js(t) || (e._recent = t), i || Sf(e, t), e._ts < 0 && wo(e, e._tTime), e;
}, Af = function(e, t) {
  return (Kt.ScrollTrigger || pl("scrollTrigger", t)) && Kt.ScrollTrigger.create(t, e);
}, Mf = function(e, t, r, i, s) {
  if (bl(e, t, s), !e._initted)
    return 1;
  if (!r && e._pt && !ht && (e._dur && e.vars.lazy !== !1 || !e._dur && e.vars.lazy) && yf !== $t.frame)
    return Un.push(e), e._lazy = [s, i], 1;
}, xp = function n(e) {
  var t = e.parent;
  return t && t._ts && t._initted && !t._lock && (t.rawTime() < 0 || n(t));
}, js = function(e) {
  var t = e.data;
  return t === "isFromStart" || t === "isStart";
}, Tp = function(e, t, r, i) {
  var s = e.ratio, o = t < 0 || !t && (!e._start && xp(e) && !(!e._initted && js(e)) || (e._ts < 0 || e._dp._ts < 0) && !js(e)) ? 0 : 1, a = e._rDelay, l = 0, u, c, h;
  if (a && e._repeat && (l = fs(0, e._tDur, t), c = si(l, a), e._yoyo && c & 1 && (o = 1 - o), c !== si(e._tTime, a) && (s = 1 - o, e.vars.repeatRefresh && e._initted && e.invalidate())), o !== s || ht || i || e._zTime === Ce || !t && e._zTime) {
    if (!e._initted && Mf(e, t, i, r, l))
      return;
    for (h = e._zTime, e._zTime = t || (r ? Ce : 0), r || (r = t && !h), e.ratio = o, e._from && (o = 1 - o), e._time = 0, e._tTime = l, u = e._pt; u; )
      u.r(o, u.d), u = u._next;
    t < 0 && ma(e, t, r, !0), e._onUpdate && !r && Xt(e, "onUpdate"), l && e._repeat && !r && e.parent && Xt(e, "onRepeat"), (t >= e._tDur || t < 0) && e.ratio === o && (o && jn(e, 1), !r && !ht && (Xt(e, o ? "onComplete" : "onReverseComplete", !0), e._prom && e._prom()));
  } else e._zTime || (e._zTime = t);
}, wp = function(e, t, r) {
  var i;
  if (r > t)
    for (i = e._first; i && i._start <= r; ) {
      if (i.data === "isPause" && i._start > t)
        return i;
      i = i._next;
    }
  else
    for (i = e._last; i && i._start >= r; ) {
      if (i.data === "isPause" && i._start < t)
        return i;
      i = i._prev;
    }
}, oi = function(e, t, r, i) {
  var s = e._repeat, o = Ve(t) || 0, a = e._tTime / e._tDur;
  return a && !i && (e._time *= o / e._dur), e._dur = o, e._tDur = s ? s < 0 ? 1e10 : Ve(o * (s + 1) + e._rDelay * s) : o, a > 0 && !i && wo(e, e._tTime = e._tDur * a), e.parent && To(e), r || yr(e.parent, e), e;
}, xu = function(e) {
  return e instanceof Et ? yr(e) : oi(e, e._dur);
}, Sp = {
  _start: 0,
  endTime: Hi,
  totalDuration: Hi
}, jt = function n(e, t, r) {
  var i = e.labels, s = e._recent || Sp, o = e.duration() >= Qt ? s.endTime(!1) : e._dur, a, l, u;
  return ot(t) && (isNaN(t) || t in i) ? (l = t.charAt(0), u = t.substr(-1) === "%", a = t.indexOf("="), l === "<" || l === ">" ? (a >= 0 && (t = t.replace(/=/, "")), (l === "<" ? s._start : s.endTime(s._repeat >= 0)) + (parseFloat(t.substr(1)) || 0) * (u ? (a < 0 ? s : r).totalDuration() / 100 : 1)) : a < 0 ? (t in i || (i[t] = o), i[t]) : (l = parseFloat(t.charAt(a - 1) + t.substr(a + 1)), u && r && (l = l / 100 * (bt(r) ? r[0] : r).totalDuration()), a > 1 ? n(e, t.substr(0, a - 1), r) + l : o + l)) : t == null ? o : +t;
}, Ei = function(e, t, r) {
  var i = Fn(t[1]), s = (i ? 2 : 1) + (e < 2 ? 0 : 1), o = t[s], a, l;
  if (i && (o.duration = t[1]), o.parent = r, e) {
    for (a = o, l = r; l && !("immediateRender" in a); )
      a = l.vars.defaults || {}, l = Rt(l.vars.inherit) && l.parent;
    o.immediateRender = Rt(a.immediateRender), e < 2 ? o.runBackwards = 1 : o.startAt = t[s - 1];
  }
  return new je(t[0], o, t[s + 1]);
}, nr = function(e, t) {
  return e || e === 0 ? t(e) : t;
}, fs = function(e, t, r) {
  return r < e ? e : r > t ? t : r;
}, yt = function(e, t) {
  return !ot(e) || !(t = dp.exec(e)) ? "" : t[1];
}, Ap = function(e, t, r) {
  return nr(r, function(i) {
    return fs(e, t, i);
  });
}, _a = [].slice, Cf = function(e, t) {
  return e && xn(e) && "length" in e && (!t && !e.length || e.length - 1 in e && xn(e[0])) && !e.nodeType && e !== pn;
}, Mp = function(e, t, r) {
  return r === void 0 && (r = []), e.forEach(function(i) {
    var s;
    return ot(i) && !t || Cf(i, 1) ? (s = r).push.apply(s, en(i)) : r.push(i);
  }) || r;
}, en = function(e, t, r) {
  return Le && !t && Le.selector ? Le.selector(e) : ot(e) && !r && (pa || !ai()) ? _a.call((t || dl).querySelectorAll(e), 0) : bt(e) ? Mp(e, r) : Cf(e) ? _a.call(e, 0) : e ? [e] : [];
}, ya = function(e) {
  return e = en(e)[0] || Gi("Invalid scope") || {}, function(t) {
    var r = e.current || e.nativeElement || e;
    return en(t, r.querySelectorAll ? r : r === e ? Gi("Invalid scope") || dl.createElement("div") : e);
  };
}, Df = function(e) {
  return e.sort(function() {
    return 0.5 - Math.random();
  });
}, Pf = function(e) {
  if ($e(e))
    return e;
  var t = xn(e) ? e : {
    each: e
  }, r = vr(t.ease), i = t.from || 0, s = parseFloat(t.base) || 0, o = {}, a = i > 0 && i < 1, l = isNaN(i) || a, u = t.axis, c = i, h = i;
  return ot(i) ? c = h = {
    center: 0.5,
    edges: 0.5,
    end: 1
  }[i] || 0 : !a && l && (c = i[0], h = i[1]), function(d, f, g) {
    var p = (g || t).length, m = o[p], x, T, w, v, b, D, _, M, A;
    if (!m) {
      if (A = t.grid === "auto" ? 0 : (t.grid || [1, Qt])[1], !A) {
        for (_ = -Qt; _ < (_ = g[A++].getBoundingClientRect().left) && A < p; )
          ;
        A < p && A--;
      }
      for (m = o[p] = [], x = l ? Math.min(A, p) * c - 0.5 : i % A, T = A === Qt ? 0 : l ? p * h / A - 0.5 : i / A | 0, _ = 0, M = Qt, D = 0; D < p; D++)
        w = D % A - x, v = T - (D / A | 0), m[D] = b = u ? Math.abs(u === "y" ? v : w) : ff(w * w + v * v), b > _ && (_ = b), b < M && (M = b);
      i === "random" && Df(m), m.max = _ - M, m.min = M, m.v = p = (parseFloat(t.amount) || parseFloat(t.each) * (A > p ? p - 1 : u ? u === "y" ? p / A : A : Math.max(A, p / A)) || 0) * (i === "edges" ? -1 : 1), m.b = p < 0 ? s - p : s, m.u = yt(t.amount || t.each) || 0, r = r && p < 0 ? zp(r) : r;
    }
    return p = (m[d] - m.min) / m.max || 0, Ve(m.b + (r ? r(p) : p) * m.v) + m.u;
  };
}, va = function(e) {
  var t = Math.pow(10, ((e + "").split(".")[1] || "").length);
  return function(r) {
    var i = Ve(Math.round(parseFloat(r) / e) * e * t);
    return (i - i % 1) / t + (Fn(r) ? 0 : yt(r));
  };
}, Ef = function(e, t) {
  var r = bt(e), i, s;
  return !r && xn(e) && (i = r = e.radius || Qt, e.values ? (e = en(e.values), (s = !Fn(e[0])) && (i *= i)) : e = va(e.increment)), nr(t, r ? $e(e) ? function(o) {
    return s = e(o), Math.abs(s - o) <= i ? s : o;
  } : function(o) {
    for (var a = parseFloat(s ? o.x : o), l = parseFloat(s ? o.y : 0), u = Qt, c = 0, h = e.length, d, f; h--; )
      s ? (d = e[h].x - a, f = e[h].y - l, d = d * d + f * f) : d = Math.abs(e[h] - a), d < u && (u = d, c = h);
    return c = !i || u <= i ? e[c] : o, s || c === o || Fn(o) ? c : c + yt(o);
  } : va(e));
}, kf = function(e, t, r, i) {
  return nr(bt(e) ? !t : r === !0 ? !!(r = 0) : !i, function() {
    return bt(e) ? e[~~(Math.random() * e.length)] : (r = r || 1e-5) && (i = r < 1 ? Math.pow(10, (r + "").length - 2) : 1) && Math.floor(Math.round((e - r / 2 + Math.random() * (t - e + r * 0.99)) / r) * r * i) / i;
  });
}, Cp = function() {
  for (var e = arguments.length, t = new Array(e), r = 0; r < e; r++)
    t[r] = arguments[r];
  return function(i) {
    return t.reduce(function(s, o) {
      return o(s);
    }, i);
  };
}, Dp = function(e, t) {
  return function(r) {
    return e(parseFloat(r)) + (t || yt(r));
  };
}, Pp = function(e, t, r) {
  return Rf(e, t, 0, 1, r);
}, Of = function(e, t, r) {
  return nr(r, function(i) {
    return e[~~t(i)];
  });
}, Ep = function n(e, t, r) {
  var i = t - e;
  return bt(e) ? Of(e, n(0, e.length), t) : nr(r, function(s) {
    return (i + (s - e) % i) % i + e;
  });
}, kp = function n(e, t, r) {
  var i = t - e, s = i * 2;
  return bt(e) ? Of(e, n(0, e.length - 1), t) : nr(r, function(o) {
    return o = (s + (o - e) % s) % s || 0, e + (o > i ? s - o : o);
  });
}, ji = function(e) {
  return e.replace(cp, function(t) {
    var r = t.indexOf("[") + 1, i = t.substring(r || 7, r ? t.indexOf("]") : t.length - 1).split(fp);
    return kf(r ? i : +i[0], r ? 0 : +i[1], +i[2] || 1e-5);
  });
}, Rf = function(e, t, r, i, s) {
  var o = t - e, a = i - r;
  return nr(s, function(l) {
    return r + ((l - e) / o * a || 0);
  });
}, Op = function n(e, t, r, i) {
  var s = isNaN(e + t) ? 0 : function(f) {
    return (1 - f) * e + f * t;
  };
  if (!s) {
    var o = ot(e), a = {}, l, u, c, h, d;
    if (r === !0 && (i = 1) && (r = null), o)
      e = {
        p: e
      }, t = {
        p: t
      };
    else if (bt(e) && !bt(t)) {
      for (c = [], h = e.length, d = h - 2, u = 1; u < h; u++)
        c.push(n(e[u - 1], e[u]));
      h--, s = function(g) {
        g *= h;
        var p = Math.min(d, ~~g);
        return c[p](g - p);
      }, r = t;
    } else i || (e = ii(bt(e) ? [] : {}, e));
    if (!c) {
      for (l in t)
        vl.call(a, e, l, "get", t[l]);
      s = function(g) {
        return wl(g, a) || (o ? e.p : e);
      };
    }
  }
  return nr(r, s);
}, Tu = function(e, t, r) {
  var i = e.labels, s = Qt, o, a, l;
  for (o in i)
    a = i[o] - t, a < 0 == !!r && a && s > (a = Math.abs(a)) && (l = o, s = a);
  return l;
}, Xt = function(e, t, r) {
  var i = e.vars, s = i[t], o = Le, a = e._ctx, l, u, c;
  if (s)
    return l = i[t + "Params"], u = i.callbackScope || e, r && Un.length && Ks(), a && (Le = a), c = l ? s.apply(u, l) : s.call(u), Le = o, c;
}, Ti = function(e) {
  return jn(e), e.scrollTrigger && e.scrollTrigger.kill(!!ht), e.progress() < 1 && Xt(e, "onInterrupt"), e;
}, Yr, Ff = [], If = function(e) {
  if (e)
    if (e = !e.name && e.default || e, hl() || e.headless) {
      var t = e.name, r = $e(e), i = t && !r && e.init ? function() {
        this._props = [];
      } : e, s = {
        init: Hi,
        render: wl,
        add: vl,
        kill: Hp,
        modifier: Gp,
        rawVars: 0
      }, o = {
        targetTest: 0,
        get: 0,
        getSetter: Tl,
        aliases: {},
        register: 0
      };
      if (ai(), e !== i) {
        if (Wt[t])
          return;
        Gt(i, Gt(Gs(e, s), o)), ii(i.prototype, ii(s, Gs(e, o))), Wt[i.prop = t] = i, e.targetTest && (Is.push(i), gl[t] = 1), t = (t === "css" ? "CSS" : t.charAt(0).toUpperCase() + t.substr(1)) + "Plugin";
      }
      _f(t, i), e.register && e.register(Nt, i, It);
    } else
      Ff.push(e);
}, Ee = 255, wi = {
  aqua: [0, Ee, Ee],
  lime: [0, Ee, 0],
  silver: [192, 192, 192],
  black: [0, 0, 0],
  maroon: [128, 0, 0],
  teal: [0, 128, 128],
  blue: [0, 0, Ee],
  navy: [0, 0, 128],
  white: [Ee, Ee, Ee],
  olive: [128, 128, 0],
  yellow: [Ee, Ee, 0],
  orange: [Ee, 165, 0],
  gray: [128, 128, 128],
  purple: [128, 0, 128],
  green: [0, 128, 0],
  red: [Ee, 0, 0],
  pink: [Ee, 192, 203],
  cyan: [0, Ee, Ee],
  transparent: [Ee, Ee, Ee, 0]
}, No = function(e, t, r) {
  return e += e < 0 ? 1 : e > 1 ? -1 : 0, (e * 6 < 1 ? t + (r - t) * e * 6 : e < 0.5 ? r : e * 3 < 2 ? t + (r - t) * (2 / 3 - e) * 6 : t) * Ee + 0.5 | 0;
}, Lf = function(e, t, r) {
  var i = e ? Fn(e) ? [e >> 16, e >> 8 & Ee, e & Ee] : 0 : wi.black, s, o, a, l, u, c, h, d, f, g;
  if (!i) {
    if (e.substr(-1) === "," && (e = e.substr(0, e.length - 1)), wi[e])
      i = wi[e];
    else if (e.charAt(0) === "#") {
      if (e.length < 6 && (s = e.charAt(1), o = e.charAt(2), a = e.charAt(3), e = "#" + s + s + o + o + a + a + (e.length === 5 ? e.charAt(4) + e.charAt(4) : "")), e.length === 9)
        return i = parseInt(e.substr(1, 6), 16), [i >> 16, i >> 8 & Ee, i & Ee, parseInt(e.substr(7), 16) / 255];
      e = parseInt(e.substr(1), 16), i = [e >> 16, e >> 8 & Ee, e & Ee];
    } else if (e.substr(0, 3) === "hsl") {
      if (i = g = e.match(_u), !t)
        l = +i[0] % 360 / 360, u = +i[1] / 100, c = +i[2] / 100, o = c <= 0.5 ? c * (u + 1) : c + u - c * u, s = c * 2 - o, i.length > 3 && (i[3] *= 1), i[0] = No(l + 1 / 3, s, o), i[1] = No(l, s, o), i[2] = No(l - 1 / 3, s, o);
      else if (~e.indexOf("="))
        return i = e.match(df), r && i.length < 4 && (i[3] = 1), i;
    } else
      i = e.match(_u) || wi.transparent;
    i = i.map(Number);
  }
  return t && !g && (s = i[0] / Ee, o = i[1] / Ee, a = i[2] / Ee, h = Math.max(s, o, a), d = Math.min(s, o, a), c = (h + d) / 2, h === d ? l = u = 0 : (f = h - d, u = c > 0.5 ? f / (2 - h - d) : f / (h + d), l = h === s ? (o - a) / f + (o < a ? 6 : 0) : h === o ? (a - s) / f + 2 : (s - o) / f + 4, l *= 60), i[0] = ~~(l + 0.5), i[1] = ~~(u * 100 + 0.5), i[2] = ~~(c * 100 + 0.5)), r && i.length < 4 && (i[3] = 1), i;
}, Nf = function(e) {
  var t = [], r = [], i = -1;
  return e.split(qn).forEach(function(s) {
    var o = s.match(Wr) || [];
    t.push.apply(t, o), r.push(i += o.length + 1);
  }), t.c = r, t;
}, wu = function(e, t, r) {
  var i = "", s = (e + i).match(qn), o = t ? "hsla(" : "rgba(", a = 0, l, u, c, h;
  if (!s)
    return e;
  if (s = s.map(function(d) {
    return (d = Lf(d, t, 1)) && o + (t ? d[0] + "," + d[1] + "%," + d[2] + "%," + d[3] : d.join(",")) + ")";
  }), r && (c = Nf(e), l = r.c, l.join(i) !== c.c.join(i)))
    for (u = e.replace(qn, "1").split(Wr), h = u.length - 1; a < h; a++)
      i += u[a] + (~l.indexOf(a) ? s.shift() || o + "0,0,0,0)" : (c.length ? c : s.length ? s : r).shift());
  if (!u)
    for (u = e.split(qn), h = u.length - 1; a < h; a++)
      i += u[a] + s[a];
  return i + u[h];
}, qn = (function() {
  var n = "(?:\\b(?:(?:rgb|rgba|hsl|hsla)\\(.+?\\))|\\B#(?:[0-9a-f]{3,4}){1,2}\\b", e;
  for (e in wi)
    n += "|" + e + "\\b";
  return new RegExp(n + ")", "gi");
})(), Rp = /hsl[a]?\(/, Vf = function(e) {
  var t = e.join(" "), r;
  if (qn.lastIndex = 0, qn.test(t))
    return r = Rp.test(t), e[1] = wu(e[1], r), e[0] = wu(e[0], r, Nf(e[1])), !0;
}, Zi, $t = (function() {
  var n = Date.now, e = 500, t = 33, r = n(), i = r, s = 1e3 / 240, o = s, a = [], l, u, c, h, d, f, g = function p(m) {
    var x = n() - i, T = m === !0, w, v, b, D;
    if ((x > e || x < 0) && (r += x - t), i += x, b = i - r, w = b - o, (w > 0 || T) && (D = ++h.frame, d = b - h.time * 1e3, h.time = b = b / 1e3, o += w + (w >= s ? 0 : s - w), v = 1), T || (l = u(p)), v)
      for (f = 0; f < a.length; f++)
        a[f](b, d, D, m);
  };
  return h = {
    time: 0,
    frame: 0,
    tick: function() {
      g(!0);
    },
    deltaRatio: function(m) {
      return d / (1e3 / (m || 60));
    },
    wake: function() {
      gf && (!pa && hl() && (pn = pa = window, dl = pn.document || {}, Kt.gsap = Nt, (pn.gsapVersions || (pn.gsapVersions = [])).push(Nt.version), mf(qs || pn.GreenSockGlobals || !pn.gsap && pn || {}), Ff.forEach(If)), c = typeof requestAnimationFrame < "u" && requestAnimationFrame, l && h.sleep(), u = c || function(m) {
        return setTimeout(m, o - h.time * 1e3 + 1 | 0);
      }, Zi = 1, g(2));
    },
    sleep: function() {
      (c ? cancelAnimationFrame : clearTimeout)(l), Zi = 0, u = Hi;
    },
    lagSmoothing: function(m, x) {
      e = m || 1 / 0, t = Math.min(x || 33, e);
    },
    fps: function(m) {
      s = 1e3 / (m || 240), o = h.time * 1e3 + s;
    },
    add: function(m, x, T) {
      var w = x ? function(v, b, D, _) {
        m(v, b, D, _), h.remove(w);
      } : m;
      return h.remove(m), a[T ? "unshift" : "push"](w), ai(), w;
    },
    remove: function(m, x) {
      ~(x = a.indexOf(m)) && a.splice(x, 1) && f >= x && f--;
    },
    _listeners: a
  }, h;
})(), ai = function() {
  return !Zi && $t.wake();
}, _e = {}, Fp = /^[\d.\-M][\d.\-,\s]/, Ip = /["']/g, Lp = function(e) {
  for (var t = {}, r = e.substr(1, e.length - 3).split(":"), i = r[0], s = 1, o = r.length, a, l, u; s < o; s++)
    l = r[s], a = s !== o - 1 ? l.lastIndexOf(",") : l.length, u = l.substr(0, a), t[i] = isNaN(u) ? u.replace(Ip, "").trim() : +u, i = l.substr(a + 1).trim();
  return t;
}, Np = function(e) {
  var t = e.indexOf("(") + 1, r = e.indexOf(")"), i = e.indexOf("(", t);
  return e.substring(t, ~i && i < r ? e.indexOf(")", r + 1) : r);
}, Vp = function(e) {
  var t = (e + "").split("("), r = _e[t[0]];
  return r && t.length > 1 && r.config ? r.config.apply(null, ~e.indexOf("{") ? [Lp(t[1])] : Np(e).split(",").map(xf)) : _e._CE && Fp.test(e) ? _e._CE("", e) : r;
}, zp = function(e) {
  return function(t) {
    return 1 - e(1 - t);
  };
}, vr = function(e, t) {
  return e && ($e(e) ? e : _e[e] || Vp(e)) || t;
}, Er = function(e, t, r, i) {
  r === void 0 && (r = function(l) {
    return 1 - t(1 - l);
  }), i === void 0 && (i = function(l) {
    return l < 0.5 ? t(l * 2) / 2 : 1 - t((1 - l) * 2) / 2;
  });
  var s = {
    easeIn: t,
    easeOut: r,
    easeInOut: i
  }, o;
  return Ft(e, function(a) {
    _e[a] = Kt[a] = s, _e[o = a.toLowerCase()] = r;
    for (var l in s)
      _e[o + (l === "easeIn" ? ".in" : l === "easeOut" ? ".out" : ".inOut")] = _e[a + "." + l] = s[l];
  }), s;
}, zf = function(e) {
  return function(t) {
    return t < 0.5 ? (1 - e(1 - t * 2)) / 2 : 0.5 + e((t - 0.5) * 2) / 2;
  };
}, Vo = function n(e, t, r) {
  var i = t >= 1 ? t : 1, s = (r || (e ? 0.3 : 0.45)) / (t < 1 ? t : 1), o = s / da * (Math.asin(1 / i) || 0), a = function(c) {
    return c === 1 ? 1 : i * Math.pow(2, -10 * c) * up((c - o) * s) + 1;
  }, l = e === "out" ? a : e === "in" ? function(u) {
    return 1 - a(1 - u);
  } : zf(a);
  return s = da / s, l.config = function(u, c) {
    return n(e, u, c);
  }, l;
}, zo = function n(e, t) {
  t === void 0 && (t = 1.70158);
  var r = function(o) {
    return o ? --o * o * ((t + 1) * o + t) + 1 : 0;
  }, i = e === "out" ? r : e === "in" ? function(s) {
    return 1 - r(1 - s);
  } : zf(r);
  return i.config = function(s) {
    return n(e, s);
  }, i;
};
Ft("Linear,Quad,Cubic,Quart,Quint,Strong", function(n, e) {
  var t = e < 5 ? e + 1 : e;
  Er(n + ",Power" + (t - 1), e ? function(r) {
    return Math.pow(r, t);
  } : function(r) {
    return r;
  }, function(r) {
    return 1 - Math.pow(1 - r, t);
  }, function(r) {
    return r < 0.5 ? Math.pow(r * 2, t) / 2 : 1 - Math.pow((1 - r) * 2, t) / 2;
  });
});
_e.Linear.easeNone = _e.none = _e.Linear.easeIn;
Er("Elastic", Vo("in"), Vo("out"), Vo());
(function(n, e) {
  var t = 1 / e, r = 2 * t, i = 2.5 * t, s = function(a) {
    return a < t ? n * a * a : a < r ? n * Math.pow(a - 1.5 / e, 2) + 0.75 : a < i ? n * (a -= 2.25 / e) * a + 0.9375 : n * Math.pow(a - 2.625 / e, 2) + 0.984375;
  };
  Er("Bounce", function(o) {
    return 1 - s(1 - o);
  }, s);
})(7.5625, 2.75);
Er("Expo", function(n) {
  return Math.pow(2, 10 * (n - 1)) * n + n * n * n * n * n * n * (1 - n);
});
Er("Circ", function(n) {
  return -(ff(1 - n * n) - 1);
});
Er("Sine", function(n) {
  return n === 1 ? 1 : -lp(n * op) + 1;
});
Er("Back", zo("in"), zo("out"), zo());
_e.SteppedEase = _e.steps = Kt.SteppedEase = {
  config: function(e, t) {
    e === void 0 && (e = 1);
    var r = 1 / e, i = e + (t ? 0 : 1), s = t ? 1 : 0, o = 1 - Ce;
    return function(a) {
      return ((i * fs(0, o, a) | 0) + s) * r;
    };
  }
};
Ki.ease = _e["quad.out"];
Ft("onComplete,onUpdate,onStart,onRepeat,onReverseComplete,onInterrupt", function(n) {
  return ml += n + "," + n + "Params,";
});
var Bf = function(e, t) {
  this.id = ap++, e._gsap = this, this.target = e, this.harness = t, this.get = t ? t.get : vf, this.set = t ? t.getSetter : Tl;
}, Ji = /* @__PURE__ */ (function() {
  function n(t) {
    this.vars = t, this._delay = +t.delay || 0, (this._repeat = t.repeat === 1 / 0 ? -2 : t.repeat || 0) && (this._rDelay = t.repeatDelay || 0, this._yoyo = !!t.yoyo || !!t.yoyoEase), this._ts = 1, oi(this, +t.duration, 1, 1), this.data = t.data, Le && (this._ctx = Le, Le.data.push(this)), Zi || $t.wake();
  }
  var e = n.prototype;
  return e.delay = function(r) {
    return r || r === 0 ? (this.parent && this.parent.smoothChildTiming && this.startTime(this._start + r - this._delay), this._delay = r, this) : this._delay;
  }, e.duration = function(r) {
    return arguments.length ? this.totalDuration(this._repeat > 0 ? r + (r + this._rDelay) * this._repeat : r) : this.totalDuration() && this._dur;
  }, e.totalDuration = function(r) {
    return arguments.length ? (this._dirty = 0, oi(this, this._repeat < 0 ? r : (r - this._repeat * this._rDelay) / (this._repeat + 1))) : this._tDur;
  }, e.totalTime = function(r, i) {
    if (ai(), !arguments.length)
      return this._tTime;
    var s = this._dp;
    if (s && s.smoothChildTiming && this._ts) {
      for (wo(this, r), !s._dp || s.parent || Sf(s, this); s && s.parent; )
        s.parent._time !== s._start + (s._ts >= 0 ? s._tTime / s._ts : (s.totalDuration() - s._tTime) / -s._ts) && s.totalTime(s._tTime, !0), s = s.parent;
      !this.parent && this._dp.autoRemoveChildren && (this._ts > 0 && r < this._tDur || this._ts < 0 && r > 0 || !this._tDur && !r) && mn(this._dp, this, this._start - this._delay);
    }
    return (this._tTime !== r || !this._dur && !i || this._initted && Math.abs(this._zTime) === Ce || !this._initted && this._dur && r || !r && !this._initted && (this.add || this._ptLookup)) && (this._ts || (this._pTime = r), bf(this, r, i)), this;
  }, e.time = function(r, i) {
    return arguments.length ? this.totalTime(Math.min(this.totalDuration(), r + bu(this)) % (this._dur + this._rDelay) || (r ? this._dur : 0), i) : this._time;
  }, e.totalProgress = function(r, i) {
    return arguments.length ? this.totalTime(this.totalDuration() * r, i) : this.totalDuration() ? Math.min(1, this._tTime / this._tDur) : this.rawTime() >= 0 && this._initted ? 1 : 0;
  }, e.progress = function(r, i) {
    return arguments.length ? this.totalTime(this.duration() * (this._yoyo && !(this.iteration() & 1) ? 1 - r : r) + bu(this), i) : this.duration() ? Math.min(1, this._time / this._dur) : this.rawTime() > 0 ? 1 : 0;
  }, e.iteration = function(r, i) {
    var s = this.duration() + this._rDelay;
    return arguments.length ? this.totalTime(this._time + (r - 1) * s, i) : this._repeat ? si(this._tTime, s) + 1 : 1;
  }, e.timeScale = function(r, i) {
    if (!arguments.length)
      return this._rts === -Ce ? 0 : this._rts;
    if (this._rts === r)
      return this;
    var s = this.parent && this._ts ? Hs(this.parent._time, this) : this._tTime, o = this._rts < 0;
    this._rts = +r || 0, this._ts = this._ps || r === -Ce ? 0 : this._rts;
    var a = this.totalDuration();
    return (o !== this._rts < 0 || s > 0 && s < a) && this.totalTime(fs(-Math.abs(this._delay), a, s), i !== !1), To(this), vp(this);
  }, e.paused = function(r) {
    if (!arguments.length)
      return this._ps;
    if (this._ps !== r)
      if (this._ps = r, r)
        this._pTime = this._tTime || Math.max(-this._delay, this.rawTime()), this._ts = this._act = 0;
      else {
        ai(), this._ts = this._rts;
        var i = this.parent && !this.parent.smoothChildTiming ? this.rawTime() : this._tTime || this._pTime, s = this.progress() === 1 && Math.abs(this._zTime) !== Ce, o;
        if (s)
          for (this._tTime -= Ce, o = this._first; o; ) {
            if (!o._dur && o._zTime < 0 && o._ts && o._start <= i + Ce) {
              s = !1;
              break;
            }
            o = o._next;
          }
        this.totalTime(i, s);
      }
    return this;
  }, e.startTime = function(r) {
    if (arguments.length) {
      this._start = Ve(r);
      var i = this.parent || this._dp;
      return i && (i._sort || !this.parent) && mn(i, this, this._start - this._delay), this;
    }
    return this._start;
  }, e.endTime = function(r) {
    return this._start + (Rt(r) ? this.totalDuration() : this.duration()) / Math.abs(this._ts || 1);
  }, e.rawTime = function(r) {
    var i = this.parent || this._dp;
    return i ? r && (!this._ts || this._repeat && this._time && this.totalProgress() < 1) ? this._tTime % (this._dur + this._rDelay) : this._ts ? Hs(i.rawTime(r), this) : this._tTime : this._tTime;
  }, e.revert = function(r) {
    r === void 0 && (r = gp);
    var i = ht;
    return ht = r, yl(this) && (this.timeline && this.timeline.revert(r), this.totalTime(-0.01, r.suppressEvents)), this.data !== "nested" && r.kill !== !1 && this.kill(), ht = i, this;
  }, e.globalTime = function(r) {
    for (var i = this, s = arguments.length ? r : i.rawTime(); i; )
      s = i._start + s / (Math.abs(i._ts) || 1), i = i._dp;
    return !this.parent && this._sat ? this._sat.globalTime(r) : s;
  }, e.repeat = function(r) {
    return arguments.length ? (this._repeat = r === 1 / 0 ? -2 : r, xu(this)) : this._repeat === -2 ? 1 / 0 : this._repeat;
  }, e.repeatDelay = function(r) {
    if (arguments.length) {
      var i = this._time;
      return this._rDelay = r, xu(this), i ? this.time(i) : this;
    }
    return this._rDelay;
  }, e.yoyo = function(r) {
    return arguments.length ? (this._yoyo = r, this) : this._yoyo;
  }, e.seek = function(r, i) {
    return this.totalTime(jt(this, r), Rt(i));
  }, e.restart = function(r, i) {
    return this.play().totalTime(r ? -this._delay : 0, Rt(i)), this._dur || (this._zTime = -Ce), this;
  }, e.play = function(r, i) {
    return r != null && this.seek(r, i), this.reversed(!1).paused(!1);
  }, e.reverse = function(r, i) {
    return r != null && this.seek(r || this.totalDuration(), i), this.reversed(!0).paused(!1);
  }, e.pause = function(r, i) {
    return r != null && this.seek(r, i), this.paused(!0);
  }, e.resume = function() {
    return this.paused(!1);
  }, e.reversed = function(r) {
    return arguments.length ? (!!r !== this.reversed() && this.timeScale(-this._rts || (r ? -Ce : 0)), this) : this._rts < 0;
  }, e.invalidate = function() {
    return this._initted = this._act = 0, this._zTime = -Ce, this;
  }, e.isActive = function() {
    var r = this.parent || this._dp, i = this._start, s;
    return !!(!r || this._ts && this._initted && r.isActive() && (s = r.rawTime(!0)) >= i && s < this.endTime(!0) - Ce);
  }, e.eventCallback = function(r, i, s) {
    var o = this.vars;
    return arguments.length > 1 ? (i ? (o[r] = i, s && (o[r + "Params"] = s), r === "onUpdate" && (this._onUpdate = i)) : delete o[r], this) : o[r];
  }, e.then = function(r) {
    var i = this, s = i._prom;
    return new Promise(function(o) {
      var a = $e(r) ? r : Tf, l = function() {
        var c = i.then;
        i.then = null, s && s(), $e(a) && (a = a(i)) && (a.then || a === i) && (i.then = c), o(a), i.then = c;
      };
      i._initted && i.totalProgress() === 1 && i._ts >= 0 || !i._tTime && i._ts < 0 ? l() : i._prom = l;
    });
  }, e.kill = function() {
    Ti(this);
  }, n;
})();
Gt(Ji.prototype, {
  _time: 0,
  _start: 0,
  _end: 0,
  _tTime: 0,
  _tDur: 0,
  _dirty: 0,
  _repeat: 0,
  _yoyo: !1,
  parent: null,
  _initted: !1,
  _rDelay: 0,
  _ts: 1,
  _dp: 0,
  ratio: 0,
  _zTime: -Ce,
  _prom: 0,
  _ps: !1,
  _rts: 1
});
var Et = /* @__PURE__ */ (function(n) {
  cf(e, n);
  function e(r, i) {
    var s;
    return r === void 0 && (r = {}), s = n.call(this, r) || this, s.labels = {}, s.smoothChildTiming = !!r.smoothChildTiming, s.autoRemoveChildren = !!r.autoRemoveChildren, s._sort = Rt(r.sortChildren), ze && mn(r.parent || ze, Mn(s), i), r.reversed && s.reverse(), r.paused && s.paused(!0), r.scrollTrigger && Af(Mn(s), r.scrollTrigger), s;
  }
  var t = e.prototype;
  return t.to = function(i, s, o) {
    return Ei(0, arguments, this), this;
  }, t.from = function(i, s, o) {
    return Ei(1, arguments, this), this;
  }, t.fromTo = function(i, s, o, a) {
    return Ei(2, arguments, this), this;
  }, t.set = function(i, s, o) {
    return s.duration = 0, s.parent = this, Pi(s).repeatDelay || (s.repeat = 0), s.immediateRender = !!s.immediateRender, new je(i, s, jt(this, o), 1), this;
  }, t.call = function(i, s, o) {
    return mn(this, je.delayedCall(0, i, s), o);
  }, t.staggerTo = function(i, s, o, a, l, u, c) {
    return o.duration = s, o.stagger = o.stagger || a, o.onComplete = u, o.onCompleteParams = c, o.parent = this, new je(i, o, jt(this, l)), this;
  }, t.staggerFrom = function(i, s, o, a, l, u, c) {
    return o.runBackwards = 1, Pi(o).immediateRender = Rt(o.immediateRender), this.staggerTo(i, s, o, a, l, u, c);
  }, t.staggerFromTo = function(i, s, o, a, l, u, c, h) {
    return a.startAt = o, Pi(a).immediateRender = Rt(a.immediateRender), this.staggerTo(i, s, a, l, u, c, h);
  }, t.render = function(i, s, o) {
    var a = this._time, l = this._dirty ? this.totalDuration() : this._tDur, u = this._dur, c = i <= 0 ? 0 : Ve(i), h = this._zTime < 0 != i < 0 && (this._initted || !u), d, f, g, p, m, x, T, w, v, b, D, _;
    if (this !== ze && c > l && i >= 0 && (c = l), c !== this._tTime || o || h) {
      if (a !== this._time && u && (c += this._time - a, i += this._time - a), d = c, v = this._start, w = this._ts, x = !w, h && (u || (a = this._zTime), (i || !s) && (this._zTime = i)), this._repeat) {
        if (D = this._yoyo, m = u + this._rDelay, this._repeat < -1 && i < 0)
          return this.totalTime(m * 100 + i, s, o);
        if (d = Ve(c % m), c === l ? (p = this._repeat, d = u) : (b = Ve(c / m), p = ~~b, p && p === b && (d = u, p--), d > u && (d = u)), b = si(this._tTime, m), !a && this._tTime && b !== p && this._tTime - b * m - this._dur <= 0 && (b = p), D && p & 1 && (d = u - d, _ = 1), p !== b && !this._lock) {
          var M = D && b & 1, A = M === (D && p & 1);
          if (p < b && (M = !M), a = M ? 0 : c % u ? u : c, this._lock = 1, this.render(a || (_ ? 0 : Ve(p * m)), s, !u)._lock = 0, this._tTime = c, !s && this.parent && Xt(this, "onRepeat"), this.vars.repeatRefresh && !_ && (this.invalidate()._lock = 1, b = p), a && a !== this._time || x !== !this._ts || this.vars.onRepeat && !this.parent && !this._act)
            return this;
          if (u = this._dur, l = this._tDur, A && (this._lock = 2, a = M ? u : -1e-4, this.render(a, !0), this.vars.repeatRefresh && !_ && this.invalidate()), this._lock = 0, !this._ts && !x)
            return this;
        }
      }
      if (this._hasPause && !this._forcing && this._lock < 2 && (T = wp(this, Ve(a), Ve(d)), T && (c -= d - (d = T._start))), this._tTime = c, this._time = d, this._act = !!w, this._initted || (this._onUpdate = this.vars.onUpdate, this._initted = 1, this._zTime = i, a = 0), !a && c && u && !s && !b && (Xt(this, "onStart"), this._tTime !== c))
        return this;
      if (d >= a && i >= 0)
        for (f = this._first; f; ) {
          if (g = f._next, (f._act || d >= f._start) && f._ts && T !== f) {
            if (f.parent !== this)
              return this.render(i, s, o);
            if (f.render(f._ts > 0 ? (d - f._start) * f._ts : (f._dirty ? f.totalDuration() : f._tDur) + (d - f._start) * f._ts, s, o), d !== this._time || !this._ts && !x) {
              T = 0, g && (c += this._zTime = -Ce);
              break;
            }
          }
          f = g;
        }
      else {
        f = this._last;
        for (var S = i < 0 ? i : d; f; ) {
          if (g = f._prev, (f._act || S <= f._end) && f._ts && T !== f) {
            if (f.parent !== this)
              return this.render(i, s, o);
            if (f.render(f._ts > 0 ? (S - f._start) * f._ts : (f._dirty ? f.totalDuration() : f._tDur) + (S - f._start) * f._ts, s, o || ht && yl(f)), d !== this._time || !this._ts && !x) {
              T = 0, g && (c += this._zTime = S ? -Ce : Ce);
              break;
            }
          }
          f = g;
        }
      }
      if (T && !s && (this.pause(), T.render(d >= a ? 0 : -Ce)._zTime = d >= a ? 1 : -1, this._ts))
        return this._start = v, To(this), this.render(i, s, o);
      this._onUpdate && !s && Xt(this, "onUpdate", !0), (c === l && this._tTime >= this.totalDuration() || !c && a) && (v === this._start || Math.abs(w) !== Math.abs(this._ts)) && (this._lock || ((i || !u) && (c === l && this._ts > 0 || !c && this._ts < 0) && jn(this, 1), !s && !(i < 0 && !a) && (c || a || !l) && (Xt(this, c === l && i >= 0 ? "onComplete" : "onReverseComplete", !0), this._prom && !(c < l && this.timeScale() > 0) && this._prom())));
    }
    return this;
  }, t.add = function(i, s) {
    var o = this;
    if (Fn(s) || (s = jt(this, s, i)), !(i instanceof Ji)) {
      if (bt(i))
        return i.forEach(function(a) {
          return o.add(a, s);
        }), this;
      if (ot(i))
        return this.addLabel(i, s);
      if ($e(i))
        i = je.delayedCall(0, i);
      else
        return this;
    }
    return this !== i ? mn(this, i, s) : this;
  }, t.getChildren = function(i, s, o, a) {
    i === void 0 && (i = !0), s === void 0 && (s = !0), o === void 0 && (o = !0), a === void 0 && (a = -Qt);
    for (var l = [], u = this._first; u; )
      u._start >= a && (u instanceof je ? s && l.push(u) : (o && l.push(u), i && l.push.apply(l, u.getChildren(!0, s, o)))), u = u._next;
    return l;
  }, t.getById = function(i) {
    for (var s = this.getChildren(1, 1, 1), o = s.length; o--; )
      if (s[o].vars.id === i)
        return s[o];
  }, t.remove = function(i) {
    return ot(i) ? this.removeLabel(i) : $e(i) ? this.killTweensOf(i) : (i.parent === this && xo(this, i), i === this._recent && (this._recent = this._last), yr(this));
  }, t.totalTime = function(i, s) {
    return arguments.length ? (this._forcing = 1, !this._dp && this._ts && (this._start = Ve($t.time - (this._ts > 0 ? i / this._ts : (this.totalDuration() - i) / -this._ts))), n.prototype.totalTime.call(this, i, s), this._forcing = 0, this) : this._tTime;
  }, t.addLabel = function(i, s) {
    return this.labels[i] = jt(this, s), this;
  }, t.removeLabel = function(i) {
    return delete this.labels[i], this;
  }, t.addPause = function(i, s, o) {
    var a = je.delayedCall(0, s || Hi, o);
    return a.data = "isPause", this._hasPause = 1, mn(this, a, jt(this, i));
  }, t.removePause = function(i) {
    var s = this._first;
    for (i = jt(this, i); s; )
      s._start === i && s.data === "isPause" && jn(s), s = s._next;
  }, t.killTweensOf = function(i, s, o) {
    for (var a = this.getTweensOf(i, o), l = a.length; l--; )
      Bn !== a[l] && a[l].kill(i, s);
    return this;
  }, t.getTweensOf = function(i, s) {
    for (var o = [], a = en(i), l = this._first, u = Fn(s), c; l; )
      l instanceof je ? mp(l._targets, a) && (u ? (!Bn || l._initted && l._ts) && l.globalTime(0) <= s && l.globalTime(l.totalDuration()) > s : !s || l.isActive()) && o.push(l) : (c = l.getTweensOf(a, s)).length && o.push.apply(o, c), l = l._next;
    return o;
  }, t.tweenTo = function(i, s) {
    s = s || {};
    var o = this, a = jt(o, i), l = s, u = l.startAt, c = l.onStart, h = l.onStartParams, d = l.immediateRender, f, g = je.to(o, Gt({
      ease: s.ease || "none",
      lazy: !1,
      immediateRender: !1,
      time: a,
      overwrite: "auto",
      duration: s.duration || Math.abs((a - (u && "time" in u ? u.time : o._time)) / o.timeScale()) || Ce,
      onStart: function() {
        if (o.pause(), !f) {
          var m = s.duration || Math.abs((a - (u && "time" in u ? u.time : o._time)) / o.timeScale());
          g._dur !== m && oi(g, m, 0, 1).render(g._time, !0, !0), f = 1;
        }
        c && c.apply(g, h || []);
      }
    }, s));
    return d ? g.render(0) : g;
  }, t.tweenFromTo = function(i, s, o) {
    return this.tweenTo(s, Gt({
      startAt: {
        time: jt(this, i)
      }
    }, o));
  }, t.recent = function() {
    return this._recent;
  }, t.nextLabel = function(i) {
    return i === void 0 && (i = this._time), Tu(this, jt(this, i));
  }, t.previousLabel = function(i) {
    return i === void 0 && (i = this._time), Tu(this, jt(this, i), 1);
  }, t.currentLabel = function(i) {
    return arguments.length ? this.seek(i, !0) : this.previousLabel(this._time + Ce);
  }, t.shiftChildren = function(i, s, o) {
    o === void 0 && (o = 0);
    var a = this._first, l = this.labels, u;
    for (i = Ve(i); a; )
      a._start >= o && (a._start += i, a._end += i), a = a._next;
    if (s)
      for (u in l)
        l[u] >= o && (l[u] += i);
    return yr(this);
  }, t.invalidate = function(i) {
    var s = this._first;
    for (this._lock = 0; s; )
      s.invalidate(i), s = s._next;
    return n.prototype.invalidate.call(this, i);
  }, t.clear = function(i) {
    i === void 0 && (i = !0);
    for (var s = this._first, o; s; )
      o = s._next, this.remove(s), s = o;
    return this._dp && (this._time = this._tTime = this._pTime = 0), i && (this.labels = {}), yr(this);
  }, t.totalDuration = function(i) {
    var s = 0, o = this, a = o._last, l = Qt, u, c, h;
    if (arguments.length)
      return o.timeScale((o._repeat < 0 ? o.duration() : o.totalDuration()) / (o.reversed() ? -i : i));
    if (o._dirty) {
      for (h = o.parent; a; )
        u = a._prev, a._dirty && a.totalDuration(), c = a._start, c > l && o._sort && a._ts && !o._lock ? (o._lock = 1, mn(o, a, c - a._delay, 1)._lock = 0) : l = c, c < 0 && a._ts && (s -= c, (!h && !o._dp || h && h.smoothChildTiming) && (o._start += Ve(c / o._ts), o._time -= c, o._tTime -= c), o.shiftChildren(-c, !1, -1 / 0), l = 0), a._end > s && a._ts && (s = a._end), a = u;
      oi(o, o === ze && o._time > s ? o._time : s, 1, 1), o._dirty = 0;
    }
    return o._tDur;
  }, e.updateRoot = function(i) {
    if (ze._ts && (bf(ze, Hs(i, ze)), yf = $t.frame), $t.frame >= yu) {
      yu += qt.autoSleep || 120;
      var s = ze._first;
      if ((!s || !s._ts) && qt.autoSleep && $t._listeners.length < 2) {
        for (; s && !s._ts; )
          s = s._next;
        s || $t.sleep();
      }
    }
  }, e;
})(Ji);
Gt(Et.prototype, {
  _lock: 0,
  _hasPause: 0,
  _forcing: 0
});
var Bp = function(e, t, r, i, s, o, a) {
  var l = new It(this._pt, e, t, 0, 1, Uf, null, s), u = 0, c = 0, h, d, f, g, p, m, x, T;
  for (l.b = r, l.e = i, r += "", i += "", (x = ~i.indexOf("random(")) && (i = ji(i)), o && (T = [r, i], o(T, e, t), r = T[0], i = T[1]), d = r.match(Io) || []; h = Io.exec(i); )
    g = h[0], p = i.substring(u, h.index), f ? f = (f + 1) % 5 : p.substr(-5) === "rgba(" && (f = 1), g !== d[c++] && (m = parseFloat(d[c - 1]) || 0, l._pt = {
      _next: l._pt,
      p: p || c === 1 ? p : ",",
      //note: SVG spec allows omission of comma/space when a negative sign is wedged between two numbers, like 2.5-5.3 instead of 2.5,-5.3 but when tweening, the negative value may switch to positive, so we insert the comma just in case.
      s: m,
      c: g.charAt(1) === "=" ? Kr(m, g) - m : parseFloat(g) - m,
      m: f && f < 4 ? Math.round : 0
    }, u = Io.lastIndex);
  return l.c = u < i.length ? i.substring(u, i.length) : "", l.fp = a, (pf.test(i) || x) && (l.e = 0), this._pt = l, l;
}, vl = function(e, t, r, i, s, o, a, l, u, c) {
  $e(i) && (i = i(s || 0, e, o));
  var h = e[t], d = r !== "get" ? r : $e(h) ? u ? e[t.indexOf("set") || !$e(e["get" + t.substr(3)]) ? t : "get" + t.substr(3)](u) : e[t]() : h, f = $e(h) ? u ? Up : $f : xl, g;
  if (ot(i) && (~i.indexOf("random(") && (i = ji(i)), i.charAt(1) === "=" && (g = Kr(d, i) + (yt(d) || 0), (g || g === 0) && (i = g))), !c || d !== i || ba)
    return !isNaN(d * i) && i !== "" ? (g = new It(this._pt, e, t, +d || 0, i - (d || 0), typeof h == "boolean" ? Kp : Xf, 0, f), u && (g.fp = u), a && g.modifier(a, this, e), this._pt = g) : (!h && !(t in e) && pl(t, i), Bp.call(this, e, t, d, i, f, l || qt.stringFilter, u));
}, Wp = function(e, t, r, i, s) {
  if ($e(e) && (e = ki(e, s, t, r, i)), !xn(e) || e.style && e.nodeType || bt(e) || hf(e))
    return ot(e) ? ki(e, s, t, r, i) : e;
  var o = {}, a;
  for (a in e)
    o[a] = ki(e[a], s, t, r, i);
  return o;
}, Wf = function(e, t, r, i, s, o) {
  var a, l, u, c;
  if (Wt[e] && (a = new Wt[e]()).init(s, a.rawVars ? t[e] : Wp(t[e], i, s, o, r), r, i, o) !== !1 && (r._pt = l = new It(r._pt, s, e, 0, 1, a.render, a, 0, a.priority), r !== Yr))
    for (u = r._ptLookup[r._targets.indexOf(s)], c = a._props.length; c--; )
      u[a._props[c]] = l;
  return a;
}, Bn, ba, bl = function n(e, t, r) {
  var i = e.vars, s = i.ease, o = i.startAt, a = i.immediateRender, l = i.lazy, u = i.onUpdate, c = i.runBackwards, h = i.yoyoEase, d = i.keyframes, f = i.autoRevert, g = e._dur, p = e._startAt, m = e._targets, x = e.parent, T = x && x.data === "nested" ? x.vars.targets : m, w = e._overwrite === "auto" && !cl, v = e.timeline, b = i.easeReverse || h, D, _, M, A, S, R, P, V, z, K, X, F, Z;
  if (v && (!d || !s) && (s = "none"), e._ease = vr(s, Ki.ease), e._rEase = b && (vr(b) || e._ease), e._from = !v && !!i.runBackwards, e._from && (e.ratio = 1), !v || d && !i.stagger) {
    if (V = m[0] ? _r(m[0]).harness : 0, F = V && i[V.prop], D = Gs(i, gl), p && (p._zTime < 0 && p.progress(1), t < 0 && c && a && !f ? p.render(-1, !0) : p.revert(c && g ? Fs : pp), p._lazy = 0), o) {
      if (jn(e._startAt = je.set(m, Gt({
        data: "isStart",
        overwrite: !1,
        parent: x,
        immediateRender: !0,
        lazy: !p && Rt(l),
        startAt: null,
        delay: 0,
        onUpdate: u && function() {
          return Xt(e, "onUpdate");
        },
        stagger: 0
      }, o))), e._startAt._dp = 0, e._startAt._sat = e, t < 0 && (ht || !a && !f) && e._startAt.revert(Fs), a && g && t <= 0 && r <= 0) {
        t && (e._zTime = t);
        return;
      }
    } else if (c && g && !p) {
      if (t && (a = !1), M = Gt({
        overwrite: !1,
        data: "isFromStart",
        //we tag the tween with as "isFromStart" so that if [inside a plugin] we need to only do something at the very END of a tween, we have a way of identifying this tween as merely the one that's setting the beginning values for a "from()" tween. For example, clearProps in CSSPlugin should only get applied at the very END of a tween and without this tag, from(...{height:100, clearProps:"height", delay:1}) would wipe the height at the beginning of the tween and after 1 second, it'd kick back in.
        lazy: a && !p && Rt(l),
        immediateRender: a,
        //zero-duration tweens render immediately by default, but if we're not specifically instructed to render this tween immediately, we should skip this and merely _init() to record the starting values (rendering them immediately would push them to completion which is wasteful in that case - we'd have to render(-1) immediately after)
        stagger: 0,
        parent: x
        //ensures that nested tweens that had a stagger are handled properly, like gsap.from(".class", {y: gsap.utils.wrap([-100,100]), stagger: 0.5})
      }, D), F && (M[V.prop] = F), jn(e._startAt = je.set(m, M)), e._startAt._dp = 0, e._startAt._sat = e, t < 0 && (ht ? e._startAt.revert(Fs) : e._startAt.render(-1, !0)), e._zTime = t, !a)
        n(e._startAt, Ce, Ce);
      else if (!t)
        return;
    }
    for (e._pt = e._ptCache = 0, l = g && Rt(l) || l && !g, _ = 0; _ < m.length; _++) {
      if (S = m[_], P = S._gsap || _l(m)[_]._gsap, e._ptLookup[_] = K = {}, ga[P.id] && Un.length && Ks(), X = T === m ? _ : T.indexOf(S), V && (z = new V()).init(S, F || D, e, X, T) !== !1 && (e._pt = A = new It(e._pt, S, z.name, 0, 1, z.render, z, 0, z.priority), z._props.forEach(function(te) {
        K[te] = A;
      }), z.priority && (R = 1)), !V || F)
        for (M in D)
          Wt[M] && (z = Wf(M, D, e, X, S, T)) ? z.priority && (R = 1) : K[M] = A = vl.call(e, S, M, "get", D[M], X, T, 0, i.stringFilter);
      e._op && e._op[_] && e.kill(S, e._op[_]), w && e._pt && (Bn = e, ze.killTweensOf(S, K, e.globalTime(t)), Z = !e.parent, Bn = 0), e._pt && l && (ga[P.id] = 1);
    }
    R && qf(e), e._onInit && e._onInit(e);
  }
  e._onUpdate = u, e._initted = (!e._op || e._pt) && !Z, d && t <= 0 && v.render(Qt, !0, !0);
}, Yp = function(e, t, r, i, s, o, a, l) {
  var u = (e._pt && e._ptCache || (e._ptCache = {}))[t], c, h, d, f;
  if (!u)
    for (u = e._ptCache[t] = [], d = e._ptLookup, f = e._targets.length; f--; ) {
      if (c = d[f][t], c && c.d && c.d._pt)
        for (c = c.d._pt; c && c.p !== t && c.fp !== t; )
          c = c._next;
      if (!c)
        return ba = 1, e.vars[t] = "+=0", bl(e, a), ba = 0, l ? Gi(t + " not eligible for reset. Try splitting into individual properties") : 1;
      u.push(c);
    }
  for (f = u.length; f--; )
    h = u[f], c = h._pt || h, c.s = (i || i === 0) && !s ? i : c.s + (i || 0) + o * c.c, c.c = r - c.s, h.e && (h.e = qe(r) + yt(h.e)), h.b && (h.b = c.s + yt(h.b));
}, $p = function(e, t) {
  var r = e[0] ? _r(e[0]).harness : 0, i = r && r.aliases, s, o, a, l;
  if (!i)
    return t;
  s = ii({}, t);
  for (o in i)
    if (o in s)
      for (l = i[o].split(","), a = l.length; a--; )
        s[l[a]] = s[o];
  return s;
}, Xp = function(e, t, r, i) {
  var s = t.ease || i || "power1.inOut", o, a;
  if (bt(t))
    a = r[e] || (r[e] = []), t.forEach(function(l, u) {
      return a.push({
        t: u / (t.length - 1) * 100,
        v: l,
        e: s
      });
    });
  else
    for (o in t)
      a = r[o] || (r[o] = []), o === "ease" || a.push({
        t: parseFloat(e),
        v: t[o],
        e: s
      });
}, ki = function(e, t, r, i, s) {
  return $e(e) ? e.call(t, r, i, s) : ot(e) && ~e.indexOf("random(") ? ji(e) : e;
}, Zs = ml + "repeat,repeatDelay,yoyo,repeatRefresh,yoyoEase,easeReverse,autoRevert", Yf = {};
Ft(Zs + ",id,stagger,delay,duration,paused,scrollTrigger", function(n) {
  return Yf[n] = 1;
});
Zs = Zs.split(",");
var je = /* @__PURE__ */ (function(n) {
  cf(e, n);
  function e(r, i, s, o) {
    var a;
    typeof i == "number" && (s.duration = i, i = s, s = null), a = n.call(this, o ? i : Pi(i)) || this;
    var l = a.vars, u = l.duration, c = l.delay, h = l.immediateRender, d = l.stagger, f = l.overwrite, g = l.keyframes, p = l.defaults, m = l.scrollTrigger, x = i.parent || ze, T = (bt(r) || hf(r) ? Fn(r[0]) : "length" in i) ? [r] : en(r), w, v, b, D, _, M, A, S;
    if (a._targets = T.length ? _l(T) : Gi("GSAP target " + r + " not found. https://gsap.com", !qt.nullTargetWarn) || [], a._ptLookup = [], a._overwrite = f, g || d || _s(u) || _s(c)) {
      i = a.vars;
      var R = i.easeReverse || i.yoyoEase;
      if (w = a.timeline = new Et({
        data: "nested",
        defaults: p || {},
        targets: x && x.data === "nested" ? x.vars.targets : T
      }), w.kill(), w.parent = w._dp = Mn(a), w._start = 0, d || _s(u) || _s(c)) {
        if (D = T.length, A = d && Pf(d), xn(d))
          for (_ in d)
            ~Zs.indexOf(_) && (S || (S = {}), S[_] = d[_]);
        for (v = 0; v < D; v++)
          b = Gs(i, Yf), b.stagger = 0, R && (b.easeReverse = R), S && ii(b, S), M = T[v], b.duration = +ki(u, Mn(a), v, M, T), b.delay = (+ki(c, Mn(a), v, M, T) || 0) - a._delay, !d && D === 1 && b.delay && (a._delay = c = b.delay, a._start += c, b.delay = 0), w.to(M, b, A ? A(v, M, T) : 0), w._ease = _e.none;
        w.duration() ? u = c = 0 : a.timeline = 0;
      } else if (g) {
        Pi(Gt(w.vars.defaults, {
          ease: "none"
        })), w._ease = vr(g.ease || i.ease || "none");
        var P = 0, V, z, K;
        if (bt(g))
          g.forEach(function(X) {
            return w.to(T, X, ">");
          }), w.duration();
        else {
          b = {};
          for (_ in g)
            _ === "ease" || _ === "easeEach" || Xp(_, g[_], b, g.easeEach);
          for (_ in b)
            for (V = b[_].sort(function(X, F) {
              return X.t - F.t;
            }), P = 0, v = 0; v < V.length; v++)
              z = V[v], K = {
                ease: z.e,
                duration: (z.t - (v ? V[v - 1].t : 0)) / 100 * u
              }, K[_] = z.v, w.to(T, K, P), P += K.duration;
          w.duration() < u && w.to({}, {
            duration: u - w.duration()
          });
        }
      }
      u || a.duration(u = w.duration());
    } else
      a.timeline = 0;
    return f === !0 && !cl && (Bn = Mn(a), ze.killTweensOf(T), Bn = 0), mn(x, Mn(a), s), i.reversed && a.reverse(), i.paused && a.paused(!0), (h || !u && !g && a._start === Ve(x._time) && Rt(h) && bp(Mn(a)) && x.data !== "nested") && (a._tTime = -Ce, a.render(Math.max(0, -c) || 0)), m && Af(Mn(a), m), a;
  }
  var t = e.prototype;
  return t.render = function(i, s, o) {
    var a = this._time, l = this._tDur, u = this._dur, c = i < 0, h = i > l - Ce && !c ? l : i < Ce ? 0 : i, d, f, g, p, m, x, T, w;
    if (!u)
      Tp(this, i, s, o);
    else if (h !== this._tTime || !i || o || !this._initted && this._tTime || this._startAt && this._zTime < 0 !== c || this._lazy) {
      if (d = h, w = this.timeline, this._repeat) {
        if (p = u + this._rDelay, this._repeat < -1 && c)
          return this.totalTime(p * 100 + i, s, o);
        if (d = Ve(h % p), h === l ? (g = this._repeat, d = u) : (m = Ve(h / p), g = ~~m, g && g === m ? (d = u, g--) : d > u && (d = u)), x = this._yoyo && g & 1, x && (d = u - d), m = si(this._tTime, p), d === a && !o && this._initted && g === m)
          return this._tTime = h, this;
        g !== m && this.vars.repeatRefresh && !x && !this._lock && d !== p && this._initted && (this._lock = o = 1, this.render(Ve(p * g), !0).invalidate()._lock = 0);
      }
      if (!this._initted) {
        if (Mf(this, c ? i : d, o, s, h))
          return this._tTime = 0, this;
        if (a !== this._time && !(o && this.vars.repeatRefresh && g !== m))
          return this;
        if (u !== this._dur)
          return this.render(i, s, o);
      }
      if (this._rEase) {
        var v = d < a;
        if (v !== this._inv) {
          var b = v ? a : u - a;
          this._inv = v, this._from && (this.ratio = 1 - this.ratio), this._invRatio = this.ratio, this._invTime = a, this._invRecip = b ? (v ? -1 : 1) / b : 0, this._invScale = v ? -this.ratio : 1 - this.ratio, this._invEase = v ? this._rEase : this._ease;
        }
        this.ratio = T = this._invRatio + this._invScale * this._invEase((d - this._invTime) * this._invRecip);
      } else
        this.ratio = T = this._ease(d / u);
      if (this._from && (this.ratio = T = 1 - T), this._tTime = h, this._time = d, !this._act && this._ts && (this._act = 1, this._lazy = 0), !a && h && !s && !m && (Xt(this, "onStart"), this._tTime !== h))
        return this;
      for (f = this._pt; f; )
        f.r(T, f.d), f = f._next;
      w && w.render(i < 0 ? i : w._dur * w._ease(d / this._dur), s, o) || this._startAt && (this._zTime = i), this._onUpdate && !s && (c && ma(this, i, s, o), Xt(this, "onUpdate")), this._repeat && g !== m && this.vars.onRepeat && !s && this.parent && Xt(this, "onRepeat"), (h === this._tDur || !h) && this._tTime === h && (c && !this._onUpdate && ma(this, i, !0, !0), (i || !u) && (h === this._tDur && this._ts > 0 || !h && this._ts < 0) && jn(this, 1), !s && !(c && !a) && (h || a || x) && (Xt(this, h === l ? "onComplete" : "onReverseComplete", !0), this._prom && !(h < l && this.timeScale() > 0) && this._prom()));
    }
    return this;
  }, t.targets = function() {
    return this._targets;
  }, t.invalidate = function(i) {
    return (!i || !this.vars.runBackwards) && (this._startAt = 0), this._pt = this._op = this._onUpdate = this._lazy = this.ratio = 0, this._ptLookup = [], this.timeline && this.timeline.invalidate(i), n.prototype.invalidate.call(this, i);
  }, t.resetTo = function(i, s, o, a, l) {
    Zi || $t.wake(), this._ts || this.play();
    var u = Math.min(this._dur, (this._dp._time - this._start) * this._ts), c;
    return this._initted || bl(this, u), c = this._ease(u / this._dur), Yp(this, i, s, o, a, c, u, l) ? this.resetTo(i, s, o, a, 1) : (wo(this, 0), this.parent || wf(this._dp, this, "_first", "_last", this._dp._sort ? "_start" : 0), this.render(0));
  }, t.kill = function(i, s) {
    if (s === void 0 && (s = "all"), !i && (!s || s === "all"))
      return this._lazy = this._pt = 0, this.parent ? Ti(this) : this.scrollTrigger && this.scrollTrigger.kill(!!ht), this;
    if (this.timeline) {
      var o = this.timeline.totalDuration();
      return this.timeline.killTweensOf(i, s, Bn && Bn.vars.overwrite !== !0)._first || Ti(this), this.parent && o !== this.timeline.totalDuration() && oi(this, this._dur * this.timeline._tDur / o, 0, 1), this;
    }
    var a = this._targets, l = i ? en(i) : a, u = this._ptLookup, c = this._pt, h, d, f, g, p, m, x;
    if ((!s || s === "all") && yp(a, l))
      return s === "all" && (this._pt = 0), Ti(this);
    for (h = this._op = this._op || [], s !== "all" && (ot(s) && (p = {}, Ft(s, function(T) {
      return p[T] = 1;
    }), s = p), s = $p(a, s)), x = a.length; x--; )
      if (~l.indexOf(a[x])) {
        d = u[x], s === "all" ? (h[x] = s, g = d, f = {}) : (f = h[x] = h[x] || {}, g = s);
        for (p in g)
          m = d && d[p], m && ((!("kill" in m.d) || m.d.kill(p) === !0) && xo(this, m, "_pt"), delete d[p]), f !== "all" && (f[p] = 1);
      }
    return this._initted && !this._pt && c && Ti(this), this;
  }, e.to = function(i, s) {
    return new e(i, s, arguments[2]);
  }, e.from = function(i, s) {
    return Ei(1, arguments);
  }, e.delayedCall = function(i, s, o, a) {
    return new e(s, 0, {
      immediateRender: !1,
      lazy: !1,
      overwrite: !1,
      delay: i,
      onComplete: s,
      onReverseComplete: s,
      onCompleteParams: o,
      onReverseCompleteParams: o,
      callbackScope: a
    });
  }, e.fromTo = function(i, s, o) {
    return Ei(2, arguments);
  }, e.set = function(i, s) {
    return s.duration = 0, s.repeatDelay || (s.repeat = 0), new e(i, s);
  }, e.killTweensOf = function(i, s, o) {
    return ze.killTweensOf(i, s, o);
  }, e;
})(Ji);
Gt(je.prototype, {
  _targets: [],
  _lazy: 0,
  _startAt: 0,
  _op: 0,
  _onInit: 0
});
Ft("staggerTo,staggerFrom,staggerFromTo", function(n) {
  je[n] = function() {
    var e = new Et(), t = _a.call(arguments, 0);
    return t.splice(n === "staggerFromTo" ? 5 : 4, 0, 0), e[n].apply(e, t);
  };
});
var xl = function(e, t, r) {
  return e[t] = r;
}, $f = function(e, t, r) {
  return e[t](r);
}, Up = function(e, t, r, i) {
  return e[t](i.fp, r);
}, qp = function(e, t, r) {
  return e.setAttribute(t, r);
}, Tl = function(e, t) {
  return $e(e[t]) ? $f : fl(e[t]) && e.setAttribute ? qp : xl;
}, Xf = function(e, t) {
  return t.set(t.t, t.p, Math.round((t.s + t.c * e) * 1e6) / 1e6, t);
}, Kp = function(e, t) {
  return t.set(t.t, t.p, !!(t.s + t.c * e), t);
}, Uf = function(e, t) {
  var r = t._pt, i = "";
  if (!e && t.b)
    i = t.b;
  else if (e === 1 && t.e)
    i = t.e;
  else {
    for (; r; )
      i = r.p + (r.m ? r.m(r.s + r.c * e) : Math.round((r.s + r.c * e) * 1e4) / 1e4) + i, r = r._next;
    i += t.c;
  }
  t.set(t.t, t.p, i, t);
}, wl = function(e, t) {
  for (var r = t._pt; r; )
    r.r(e, r.d), r = r._next;
}, Gp = function(e, t, r, i) {
  for (var s = this._pt, o; s; )
    o = s._next, s.p === i && s.modifier(e, t, r), s = o;
}, Hp = function(e) {
  for (var t = this._pt, r, i; t; )
    i = t._next, t.p === e && !t.op || t.op === e ? xo(this, t, "_pt") : t.dep || (r = 1), t = i;
  return !r;
}, jp = function(e, t, r, i) {
  i.mSet(e, t, i.m.call(i.tween, r, i.mt), i);
}, qf = function(e) {
  for (var t = e._pt, r, i, s, o; t; ) {
    for (r = t._next, i = s; i && i.pr > t.pr; )
      i = i._next;
    (t._prev = i ? i._prev : o) ? t._prev._next = t : s = t, (t._next = i) ? i._prev = t : o = t, t = r;
  }
  e._pt = s;
}, It = /* @__PURE__ */ (function() {
  function n(t, r, i, s, o, a, l, u, c) {
    this.t = r, this.s = s, this.c = o, this.p = i, this.r = a || Xf, this.d = l || this, this.set = u || xl, this.pr = c || 0, this._next = t, t && (t._prev = this);
  }
  var e = n.prototype;
  return e.modifier = function(r, i, s) {
    this.mSet = this.mSet || this.set, this.set = jp, this.m = r, this.mt = s, this.tween = i;
  }, n;
})();
Ft(ml + "parent,duration,ease,delay,overwrite,runBackwards,startAt,yoyo,immediateRender,repeat,repeatDelay,data,paused,reversed,lazy,callbackScope,stringFilter,id,yoyoEase,stagger,inherit,repeatRefresh,keyframes,autoRevert,scrollTrigger,easeReverse", function(n) {
  return gl[n] = 1;
});
Kt.TweenMax = Kt.TweenLite = je;
Kt.TimelineLite = Kt.TimelineMax = Et;
ze = new Et({
  sortChildren: !1,
  defaults: Ki,
  autoRemoveChildren: !0,
  id: "root",
  smoothChildTiming: !0
});
qt.stringFilter = Vf;
var br = [], Ls = {}, Zp = [], Su = 0, Jp = 0, Bo = function(e) {
  return (Ls[e] || Zp).map(function(t) {
    return t();
  });
}, Qi = function() {
  var e = Date.now(), t = [];
  e - Su > 2 && (Bo("matchMediaInit"), br.forEach(function(r) {
    var i = r.queries, s = r.conditions, o, a, l, u;
    for (a in i)
      o = pn.matchMedia(i[a]).matches, o && (l = 1), o !== s[a] && (s[a] = o, u = 1);
    u && (r.revert(), l && t.push(r));
  }), Bo("matchMediaRevert"), t.forEach(function(r) {
    return r.onMatch(r, function(i) {
      return r.add(null, i);
    });
  }), Su = e, Bo("matchMedia"));
}, Kf = /* @__PURE__ */ (function() {
  function n(t, r) {
    this.selector = r && ya(r), this.data = [], this._r = [], this.isReverted = !1, this.id = Jp++, t && this.add(t);
  }
  var e = n.prototype;
  return e.add = function(r, i, s) {
    $e(r) && (s = i, i = r, r = $e);
    var o = this, a = function() {
      var u = Le, c = o.selector, h;
      return u && u !== o && u.data.push(o), s && (o.selector = ya(s)), Le = o, h = i.apply(o, arguments), $e(h) && o._r.push(h), Le = u, o.selector = c, o.isReverted = !1, h;
    };
    return o.last = a, r === $e ? a(o, function(l) {
      return o.add(null, l);
    }) : r ? o[r] = a : a;
  }, e.ignore = function(r) {
    var i = Le;
    Le = null, r(this), Le = i;
  }, e.getTweens = function() {
    var r = [];
    return this.data.forEach(function(i) {
      return i instanceof n ? r.push.apply(r, i.getTweens()) : i instanceof je && !(i.parent && i.parent.data === "nested") && r.push(i);
    }), r;
  }, e.clear = function() {
    this._r.length = this.data.length = 0;
  }, e.kill = function(r, i) {
    var s = this;
    if (r ? (function() {
      for (var a = s.getTweens(), l = s.data.length, u; l--; )
        u = s.data[l], u.data === "isFlip" && (u.revert(), u.getChildren(!0, !0, !1).forEach(function(c) {
          return a.splice(a.indexOf(c), 1);
        }));
      for (a.map(function(c) {
        return {
          g: c._dur || c._delay || c._sat && !c._sat.vars.immediateRender ? c.globalTime(0) : -1 / 0,
          t: c
        };
      }).sort(function(c, h) {
        return h.g - c.g || -1 / 0;
      }).forEach(function(c) {
        return c.t.revert(r);
      }), l = s.data.length; l--; )
        u = s.data[l], u instanceof Et ? u.data !== "nested" && (u.scrollTrigger && u.scrollTrigger.revert(), u.kill()) : !(u instanceof je) && u.revert && u.revert(r);
      s._r.forEach(function(c) {
        return c(r, s);
      }), s.isReverted = !0;
    })() : this.data.forEach(function(a) {
      return a.kill && a.kill();
    }), this.clear(), i) {
      for (var o = br.length; o--; )
        br[o].id === this.id && br.splice(o, 1);
      this._mqs && this._mqs.forEach(function(a) {
        return a.removeListener ? a.removeListener(Qi) : a.removeEventListener("change", Qi);
      }), this._mqs = null;
    }
  }, e.revert = function(r) {
    this.kill(r || {});
  }, n;
})(), Qp = /* @__PURE__ */ (function() {
  function n(t) {
    this.contexts = [], this.scope = t, Le && Le.data.push(this);
  }
  var e = n.prototype;
  return e.add = function(r, i, s) {
    xn(r) || (r = {
      matches: r
    });
    var o = new Kf(0, s || this.scope), a = o.conditions = {}, l, u, c;
    Le && !o.selector && (o.selector = Le.selector), this.contexts.push(o), i = o.add("onMatch", i), o.queries = r;
    for (u in r)
      u === "all" ? c = 1 : (l = pn.matchMedia(r[u]), l && (br.indexOf(o) < 0 && br.push(o), (a[u] = l.matches) && (c = 1), l.addListener ? l.addListener(Qi) : l.addEventListener("change", Qi), (o._mqs || (o._mqs = [])).push(l)));
    return c && i(o, function(h) {
      return o.add(null, h);
    }), this;
  }, e.revert = function(r) {
    this.kill(r || {});
  }, e.kill = function(r) {
    this.contexts.forEach(function(i) {
      return i.kill(r, !0);
    });
  }, n;
})(), Js = {
  registerPlugin: function() {
    for (var e = arguments.length, t = new Array(e), r = 0; r < e; r++)
      t[r] = arguments[r];
    t.forEach(function(i) {
      return If(i);
    });
  },
  timeline: function(e) {
    return new Et(e);
  },
  getTweensOf: function(e, t) {
    return ze.getTweensOf(e, t);
  },
  getProperty: function(e, t, r, i) {
    ot(e) && (e = en(e)[0]);
    var s = _r(e || {}).get, o = r ? Tf : xf;
    return r === "native" && (r = ""), e && (t ? o((Wt[t] && Wt[t].get || s)(e, t, r, i)) : function(a, l, u) {
      return o((Wt[a] && Wt[a].get || s)(e, a, l, u));
    });
  },
  quickSetter: function(e, t, r) {
    if (e = en(e), e.length > 1) {
      var i = e.map(function(c) {
        return Nt.quickSetter(c, t, r);
      }), s = i.length;
      return function(c) {
        for (var h = s; h--; )
          i[h](c);
      };
    }
    e = e[0] || {};
    var o = Wt[t], a = _r(e), l = a.harness && (a.harness.aliases || {})[t] || t, u = o ? function(c) {
      var h = new o();
      Yr._pt = 0, h.init(e, r ? c + r : c, Yr, 0, [e]), h.render(1, h), Yr._pt && wl(1, Yr);
    } : a.set(e, l);
    return o ? u : function(c) {
      return u(e, l, r ? c + r : c, a, 1);
    };
  },
  quickTo: function(e, t, r) {
    var i, s = Nt.to(e, Gt((i = {}, i[t] = "+=0.1", i.paused = !0, i.stagger = 0, i), r || {})), o = function(l, u, c) {
      return s.resetTo(t, l, u, c);
    };
    return o.tween = s, o;
  },
  isTweening: function(e) {
    return ze.getTweensOf(e, !0).length > 0;
  },
  defaults: function(e) {
    return e && e.ease && (e.ease = vr(e.ease, Ki.ease)), vu(Ki, e || {});
  },
  config: function(e) {
    return vu(qt, e || {});
  },
  registerEffect: function(e) {
    var t = e.name, r = e.effect, i = e.plugins, s = e.defaults, o = e.extendTimeline;
    (i || "").split(",").forEach(function(a) {
      return a && !Wt[a] && !Kt[a] && Gi(t + " effect requires " + a + " plugin.");
    }), Lo[t] = function(a, l, u) {
      return r(en(a), Gt(l || {}, s), u);
    }, o && (Et.prototype[t] = function(a, l, u) {
      return this.add(Lo[t](a, xn(l) ? l : (u = l) && {}, this), u);
    });
  },
  registerEase: function(e, t) {
    _e[e] = vr(t);
  },
  parseEase: function(e, t) {
    return arguments.length ? vr(e, t) : _e;
  },
  getById: function(e) {
    return ze.getById(e);
  },
  exportRoot: function(e, t) {
    e === void 0 && (e = {});
    var r = new Et(e), i, s;
    for (r.smoothChildTiming = Rt(e.smoothChildTiming), ze.remove(r), r._dp = 0, r._time = r._tTime = ze._time, i = ze._first; i; )
      s = i._next, (t || !(!i._dur && i instanceof je && i.vars.onComplete === i._targets[0])) && mn(r, i, i._start - i._delay), i = s;
    return mn(ze, r, 0), r;
  },
  context: function(e, t) {
    return e ? new Kf(e, t) : Le;
  },
  matchMedia: function(e) {
    return new Qp(e);
  },
  matchMediaRefresh: function() {
    return br.forEach(function(e) {
      var t = e.conditions, r, i;
      for (i in t)
        t[i] && (t[i] = !1, r = 1);
      r && e.revert();
    }) || Qi();
  },
  addEventListener: function(e, t) {
    var r = Ls[e] || (Ls[e] = []);
    ~r.indexOf(t) || r.push(t);
  },
  removeEventListener: function(e, t) {
    var r = Ls[e], i = r && r.indexOf(t);
    i >= 0 && r.splice(i, 1);
  },
  utils: {
    wrap: Ep,
    wrapYoyo: kp,
    distribute: Pf,
    random: kf,
    snap: Ef,
    normalize: Pp,
    getUnit: yt,
    clamp: Ap,
    splitColor: Lf,
    toArray: en,
    selector: ya,
    mapRange: Rf,
    pipe: Cp,
    unitize: Dp,
    interpolate: Op,
    shuffle: Df
  },
  install: mf,
  effects: Lo,
  ticker: $t,
  updateRoot: Et.updateRoot,
  plugins: Wt,
  globalTimeline: ze,
  core: {
    PropTween: It,
    globals: _f,
    Tween: je,
    Timeline: Et,
    Animation: Ji,
    getCache: _r,
    _removeLinkedListItem: xo,
    reverting: function() {
      return ht;
    },
    context: function(e) {
      return e && Le && (Le.data.push(e), e._ctx = Le), Le;
    },
    suppressOverwrites: function(e) {
      return cl = e;
    }
  }
};
Ft("to,from,fromTo,delayedCall,set,killTweensOf", function(n) {
  return Js[n] = je[n];
});
$t.add(Et.updateRoot);
Yr = Js.to({}, {
  duration: 0
});
var eg = function(e, t) {
  for (var r = e._pt; r && r.p !== t && r.op !== t && r.fp !== t; )
    r = r._next;
  return r;
}, tg = function(e, t) {
  var r = e._targets, i, s, o;
  for (i in t)
    for (s = r.length; s--; )
      o = e._ptLookup[s][i], o && (o = o.d) && (o._pt && (o = eg(o, i)), o && o.modifier && o.modifier(t[i], e, r[s], i));
}, Wo = function(e, t) {
  return {
    name: e,
    headless: 1,
    rawVars: 1,
    //don't pre-process function-based values or "random()" strings.
    init: function(i, s, o) {
      o._onInit = function(a) {
        var l, u;
        if (ot(s) && (l = {}, Ft(s, function(c) {
          return l[c] = 1;
        }), s = l), t) {
          l = {};
          for (u in s)
            l[u] = t(s[u]);
          s = l;
        }
        tg(a, s);
      };
    }
  };
}, Nt = Js.registerPlugin({
  name: "attr",
  init: function(e, t, r, i, s) {
    var o, a, l;
    this.tween = r;
    for (o in t)
      l = e.getAttribute(o) || "", a = this.add(e, "setAttribute", (l || 0) + "", t[o], i, s, 0, 0, o), a.op = o, a.b = l, this._props.push(o);
  },
  render: function(e, t) {
    for (var r = t._pt; r; )
      ht ? r.set(r.t, r.p, r.b, r) : r.r(e, r.d), r = r._next;
  }
}, {
  name: "endArray",
  headless: 1,
  init: function(e, t) {
    for (var r = t.length; r--; )
      this.add(e, r, e[r] || 0, t[r], 0, 0, 0, 0, 0, 1);
  }
}, Wo("roundProps", va), Wo("modifiers"), Wo("snap", Ef)) || Js;
je.version = Et.version = Nt.version = "3.15.1";
gf = 1;
hl() && ai();
_e.Power0;
_e.Power1;
_e.Power2;
_e.Power3;
_e.Power4;
_e.Linear;
_e.Quad;
_e.Cubic;
_e.Quart;
_e.Quint;
_e.Strong;
_e.Elastic;
_e.Back;
_e.SteppedEase;
_e.Bounce;
_e.Sine;
_e.Expo;
_e.Circ;
var Au, Wn, Gr, Sl, hr, Mu, Al, ng = function() {
  return typeof window < "u";
}, In = {}, ar = 180 / Math.PI, Hr = Math.PI / 180, Or = Math.atan2, Cu = 1e8, Ml = /([A-Z])/g, rg = /(left|right|width|margin|padding|x)/i, ig = /[\s,\(]\S/, _n = {
  autoAlpha: "opacity,visibility",
  scale: "scaleX,scaleY",
  alpha: "opacity"
}, xa = function(e, t) {
  return t.set(t.t, t.p, Math.round((t.s + t.c * e) * 1e4) / 1e4 + t.u, t);
}, sg = function(e, t) {
  return t.set(t.t, t.p, e === 1 ? t.e : Math.round((t.s + t.c * e) * 1e4) / 1e4 + t.u, t);
}, og = function(e, t) {
  return t.set(t.t, t.p, e ? Math.round((t.s + t.c * e) * 1e4) / 1e4 + t.u : t.b, t);
}, ag = function(e, t) {
  return t.set(t.t, t.p, e === 1 ? t.e : e ? Math.round((t.s + t.c * e) * 1e4) / 1e4 + t.u : t.b, t);
}, lg = function(e, t) {
  var r = t.s + t.c * e;
  t.set(t.t, t.p, ~~(r + (r < 0 ? -0.5 : 0.5)) + t.u, t);
}, Gf = function(e, t) {
  return t.set(t.t, t.p, e ? t.e : t.b, t);
}, Hf = function(e, t) {
  return t.set(t.t, t.p, e !== 1 ? t.b : t.e, t);
}, ug = function(e, t, r) {
  return e.style[t] = r;
}, cg = function(e, t, r) {
  return e.style.setProperty(t, r);
}, fg = function(e, t, r) {
  return e._gsap[t] = r;
}, hg = function(e, t, r) {
  return e._gsap.scaleX = e._gsap.scaleY = r;
}, dg = function(e, t, r, i, s) {
  var o = e._gsap;
  o.scaleX = o.scaleY = r, o.renderTransform(s, o);
}, pg = function(e, t, r, i, s) {
  var o = e._gsap;
  o[t] = r, o.renderTransform(s, o);
}, Be = "transform", Lt = Be + "Origin", gg = function n(e, t) {
  var r = this, i = this.target, s = i.style, o = i._gsap;
  if (e in In && s) {
    if (this.tfm = this.tfm || {}, e !== "transform")
      e = _n[e] || e, ~e.indexOf(",") ? e.split(",").forEach(function(a) {
        return r.tfm[a] = Cn(i, a);
      }) : this.tfm[e] = o.x ? o[e] : Cn(i, e), e === Lt && (this.tfm.zOrigin = o.zOrigin);
    else
      return _n.transform.split(",").forEach(function(a) {
        return n.call(r, a, t);
      });
    if (this.props.indexOf(Be) >= 0)
      return;
    o.svg && (this.svgo = i.getAttribute("data-svg-origin"), this.props.push(Lt, t, "")), e = Be;
  }
  (s || t) && this.props.push(e, t, s[e]);
}, jf = function(e) {
  e.translate && (e.removeProperty("translate"), e.removeProperty("scale"), e.removeProperty("rotate"));
}, mg = function() {
  var e = this.props, t = this.target, r = t.style, i = t._gsap, s, o;
  for (s = 0; s < e.length; s += 3)
    e[s + 1] ? e[s + 1] === 2 ? t[e[s]](e[s + 2]) : t[e[s]] = e[s + 2] : e[s + 2] ? r[e[s]] = e[s + 2] : r.removeProperty(e[s].substr(0, 2) === "--" ? e[s] : e[s].replace(Ml, "-$1").toLowerCase());
  if (this.tfm) {
    for (o in this.tfm)
      i[o] = this.tfm[o];
    i.svg && (i.renderTransform(), t.setAttribute("data-svg-origin", this.svgo || "")), s = Al(), (!s || !s.isStart) && !r[Be] && (jf(r), i.zOrigin && r[Lt] && (r[Lt] += " " + i.zOrigin + "px", i.zOrigin = 0, i.renderTransform()), i.uncache = 1);
  }
}, Zf = function(e, t) {
  var r = {
    target: e,
    props: [],
    revert: mg,
    save: gg
  };
  return e._gsap || Nt.core.getCache(e), t && e.style && e.nodeType && t.split(",").forEach(function(i) {
    return r.save(i);
  }), r;
}, Jf, Ta = function(e, t) {
  var r = Wn.createElementNS ? Wn.createElementNS((t || "http://www.w3.org/1999/xhtml").replace(/^https/, "http"), e) : Wn.createElement(e);
  return r && r.style ? r : Wn.createElement(e);
}, Ut = function n(e, t, r) {
  var i = getComputedStyle(e);
  return i[t] || i.getPropertyValue(t.replace(Ml, "-$1").toLowerCase()) || i.getPropertyValue(t) || !r && n(e, li(t) || t, 1) || "";
}, Du = "O,Moz,ms,Ms,Webkit".split(","), li = function(e, t, r) {
  var i = t || hr, s = i.style, o = 5;
  if (e in s && !r)
    return e;
  for (e = e.charAt(0).toUpperCase() + e.substr(1); o-- && !(Du[o] + e in s); )
    ;
  return o < 0 ? null : (o === 3 ? "ms" : o >= 0 ? Du[o] : "") + e;
}, wa = function() {
  ng() && window.document && (Au = window, Wn = Au.document, Gr = Wn.documentElement, hr = Ta("div") || {
    style: {}
  }, Ta("div"), Be = li(Be), Lt = Be + "Origin", hr.style.cssText = "border-width:0;line-height:0;position:absolute;padding:0", Jf = !!li("perspective"), Al = Nt.core.reverting, Sl = 1);
}, Pu = function(e) {
  var t = e.ownerSVGElement, r = Ta("svg", t && t.getAttribute("xmlns") || "http://www.w3.org/2000/svg"), i = e.cloneNode(!0), s;
  i.style.display = "block", r.appendChild(i), Gr.appendChild(r);
  try {
    s = i.getBBox();
  } catch {
  }
  return r.removeChild(i), Gr.removeChild(r), s;
}, Eu = function(e, t) {
  for (var r = t.length; r--; )
    if (e.hasAttribute(t[r]))
      return e.getAttribute(t[r]);
}, Qf = function(e) {
  var t, r;
  try {
    t = e.getBBox();
  } catch {
    t = Pu(e), r = 1;
  }
  return t && (t.width || t.height) || r || (t = Pu(e)), t && !t.width && !t.x && !t.y ? {
    x: +Eu(e, ["x", "cx", "x1"]) || 0,
    y: +Eu(e, ["y", "cy", "y1"]) || 0,
    width: 0,
    height: 0
  } : t;
}, eh = function(e) {
  return !!(e.getCTM && (!e.parentNode || e.ownerSVGElement) && Qf(e));
}, Zn = function(e, t) {
  if (t) {
    var r = e.style, i;
    t in In && t !== Lt && (t = Be), r.removeProperty ? (i = t.substr(0, 2), (i === "ms" || t.substr(0, 6) === "webkit") && (t = "-" + t), r.removeProperty(i === "--" ? t : t.replace(Ml, "-$1").toLowerCase())) : r.removeAttribute(t);
  }
}, Yn = function(e, t, r, i, s, o) {
  var a = new It(e._pt, t, r, 0, 1, o ? Hf : Gf);
  return e._pt = a, a.b = i, a.e = s, e._props.push(r), a;
}, ku = {
  deg: 1,
  rad: 1,
  turn: 1
}, _g = {
  grid: 1,
  flex: 1
}, Jn = function n(e, t, r, i) {
  var s = parseFloat(r) || 0, o = (r + "").trim().substr((s + "").length) || "px", a = hr.style, l = rg.test(t), u = e.tagName.toLowerCase() === "svg", c = (u ? "client" : "offset") + (l ? "Width" : "Height"), h = 100, d = i === "px", f = i === "%", g, p, m, x;
  if (i === o || !s || ku[i] || ku[o])
    return s;
  if (o !== "px" && !d && (s = n(e, t, r, "px")), x = e.getCTM && eh(e), (f || o === "%") && (In[t] || ~t.indexOf("adius")))
    return g = x ? e.getBBox()[l ? "width" : "height"] : e[c], qe(f ? s / g * h : s / 100 * g);
  if (a[l ? "width" : "height"] = h + (d ? o : i), p = i !== "rem" && ~t.indexOf("adius") || i === "em" && e.appendChild && !u ? e : e.parentNode, x && (p = (e.ownerSVGElement || {}).parentNode), (!p || p === Wn || !p.appendChild) && (p = Wn.body), m = p._gsap, m && f && m.width && l && m.time === $t.time && !m.uncache)
    return qe(s / m.width * h);
  if (f && (t === "height" || t === "width")) {
    var T = e.style[t];
    e.style[t] = h + i, g = e[c], T ? e.style[t] = T : Zn(e, t);
  } else
    (f || o === "%") && !_g[Ut(p, "display")] && (a.position = Ut(e, "position")), p === e && (a.position = "static"), p.appendChild(hr), g = hr[c], p.removeChild(hr), a.position = "absolute";
  return l && f && (m = _r(p), m.time = $t.time, m.width = p[c]), qe(d ? g * s / h : g && s ? h / g * s : 0);
}, Cn = function(e, t, r, i) {
  var s;
  return Sl || wa(), t in _n && t !== "transform" && (t = _n[t], ~t.indexOf(",") && (t = t.split(",")[0])), In[t] && t !== "transform" ? (s = ts(e, i), s = t !== "transformOrigin" ? s[t] : s.svg ? s.origin : eo(Ut(e, Lt)) + " " + s.zOrigin + "px") : (s = e.style[t], (!s || s === "auto" || i || ~(s + "").indexOf("calc(")) && (s = Qs[t] && Qs[t](e, t, r) || Ut(e, t) || vf(e, t) || (t === "opacity" ? 1 : 0))), r && !~(s + "").trim().indexOf(" ") ? Jn(e, t, s, r) + r : s;
}, yg = function(e, t, r, i) {
  if (!r || r === "none") {
    var s = li(t, e, 1), o = s && Ut(e, s, 1);
    o && o !== r ? (t = s, r = o) : t === "borderColor" && (r = Ut(e, "borderTopColor"));
  }
  var a = new It(this._pt, e.style, t, 0, 1, Uf), l = 0, u = 0, c, h, d, f, g, p, m, x, T, w, v, b;
  if (a.b = r, a.e = i, r += "", i += "", i.substring(0, 6) === "var(--" && (i = Ut(e, i.substring(4, i.indexOf(")")))), i === "auto" && (p = e.style[t], e.style[t] = i, i = Ut(e, t) || i, p ? e.style[t] = p : Zn(e, t)), c = [r, i], Vf(c), r = c[0], i = c[1], d = r.match(Wr) || [], b = i.match(Wr) || [], b.length) {
    for (; h = Wr.exec(i); )
      m = h[0], T = i.substring(l, h.index), g ? g = (g + 1) % 5 : (T.substr(-5) === "rgba(" || T.substr(-5) === "hsla(") && (g = 1), m !== (p = d[u++] || "") && (f = parseFloat(p) || 0, v = p.substr((f + "").length), m.charAt(1) === "=" && (m = Kr(f, m) + v), x = parseFloat(m), w = m.substr((x + "").length), l = Wr.lastIndex - w.length, w || (w = w || qt.units[t] || v, l === i.length && (i += w, a.e += w)), v !== w && (f = Jn(e, t, p, w) || 0), a._pt = {
        _next: a._pt,
        p: T || u === 1 ? T : ",",
        //note: SVG spec allows omission of comma/space when a negative sign is wedged between two numbers, like 2.5-5.3 instead of 2.5,-5.3 but when tweening, the negative value may switch to positive, so we insert the comma just in case.
        s: f,
        c: x - f,
        m: g && g < 4 || t === "zIndex" ? Math.round : 0
      });
    a.c = l < i.length ? i.substring(l, i.length) : "";
  } else
    a.r = t === "display" && i === "none" ? Hf : Gf;
  return pf.test(i) && (a.e = 0), this._pt = a, a;
}, Ou = {
  top: "0%",
  bottom: "100%",
  left: "0%",
  right: "100%",
  center: "50%"
}, vg = function(e) {
  var t = e.split(" "), r = t[0], i = t[1] || "50%";
  return (r === "top" || r === "bottom" || i === "left" || i === "right") && (e = r, r = i, i = e), t[0] = Ou[r] || r, t[1] = Ou[i] || i, t.join(" ");
}, bg = function(e, t) {
  if (t.tween && t.tween._time === t.tween._dur) {
    var r = t.t, i = r.style, s = t.u, o = r._gsap, a, l, u;
    if (s === "all" || s === !0)
      i.cssText = "", l = 1;
    else
      for (s = s.split(","), u = s.length; --u > -1; )
        a = s[u], In[a] && (l = 1, a = a === "transformOrigin" ? Lt : Be), Zn(r, a);
    l && (Zn(r, Be), o && (o.svg && r.removeAttribute("transform"), i.scale = i.rotate = i.translate = "none", ts(r, 1), o.uncache = 1, jf(i)));
  }
}, Qs = {
  clearProps: function(e, t, r, i, s) {
    if (s.data !== "isFromStart") {
      var o = e._pt = new It(e._pt, t, r, 0, 0, bg);
      return o.u = i, o.pr = -10, o.tween = s, e._props.push(r), 1;
    }
  }
  /* className feature (about 0.4kb gzipped).
  , className(plugin, target, property, endValue, tween) {
  	let _renderClassName = (ratio, data) => {
  			data.css.render(ratio, data.css);
  			if (!ratio || ratio === 1) {
  				let inline = data.rmv,
  					target = data.t,
  					p;
  				target.setAttribute("class", ratio ? data.e : data.b);
  				for (p in inline) {
  					_removeProperty(target, p);
  				}
  			}
  		},
  		_getAllStyles = (target) => {
  			let styles = {},
  				computed = getComputedStyle(target),
  				p;
  			for (p in computed) {
  				if (isNaN(p) && p !== "cssText" && p !== "length") {
  					styles[p] = computed[p];
  				}
  			}
  			_setDefaults(styles, _parseTransform(target, 1));
  			return styles;
  		},
  		startClassList = target.getAttribute("class"),
  		style = target.style,
  		cssText = style.cssText,
  		cache = target._gsap,
  		classPT = cache.classPT,
  		inlineToRemoveAtEnd = {},
  		data = {t:target, plugin:plugin, rmv:inlineToRemoveAtEnd, b:startClassList, e:(endValue.charAt(1) !== "=") ? endValue : startClassList.replace(new RegExp("(?:\\s|^)" + endValue.substr(2) + "(?![\\w-])"), "") + ((endValue.charAt(0) === "+") ? " " + endValue.substr(2) : "")},
  		changingVars = {},
  		startVars = _getAllStyles(target),
  		transformRelated = /(transform|perspective)/i,
  		endVars, p;
  	if (classPT) {
  		classPT.r(1, classPT.d);
  		_removeLinkedListItem(classPT.d.plugin, classPT, "_pt");
  	}
  	target.setAttribute("class", data.e);
  	endVars = _getAllStyles(target, true);
  	target.setAttribute("class", startClassList);
  	for (p in endVars) {
  		if (endVars[p] !== startVars[p] && !transformRelated.test(p)) {
  			changingVars[p] = endVars[p];
  			if (!style[p] && style[p] !== "0") {
  				inlineToRemoveAtEnd[p] = 1;
  			}
  		}
  	}
  	cache.classPT = plugin._pt = new PropTween(plugin._pt, target, "className", 0, 0, _renderClassName, data, 0, -11);
  	if (style.cssText !== cssText) { //only apply if things change. Otherwise, in cases like a background-image that's pulled dynamically, it could cause a refresh. See https://gsap.com/forums/topic/20368-possible-gsap-bug-switching-classnames-in-chrome/.
  		style.cssText = cssText; //we recorded cssText before we swapped classes and ran _getAllStyles() because in cases when a className tween is overwritten, we remove all the related tweening properties from that class change (otherwise class-specific stuff can't override properties we've directly set on the target's style object due to specificity).
  	}
  	_parseTransform(target, true); //to clear the caching of transforms
  	data.css = new gsap.plugins.css();
  	data.css.init(target, changingVars, tween);
  	plugin._props.push(...data.css._props);
  	return 1;
  }
  */
}, es = [1, 0, 0, 1, 0, 0], th = {}, nh = function(e) {
  return e === "matrix(1, 0, 0, 1, 0, 0)" || e === "none" || !e;
}, Ru = function(e) {
  var t = Ut(e, Be);
  return nh(t) ? es : t.substr(7).match(df).map(qe);
}, Cl = function(e, t) {
  var r = e._gsap || _r(e), i = e.style, s = Ru(e), o, a, l, u;
  return r.svg && e.getAttribute("transform") ? (l = e.transform.baseVal.consolidate().matrix, s = [l.a, l.b, l.c, l.d, l.e, l.f], s.join(",") === "1,0,0,1,0,0" ? es : s) : (s === es && !e.offsetParent && e !== Gr && !r.svg && (l = i.display, i.display = "block", o = e.parentNode, (!o || !e.offsetParent && !e.getBoundingClientRect().width) && (u = 1, a = e.nextElementSibling, Gr.appendChild(e)), s = Ru(e), l ? i.display = l : Zn(e, "display"), u && (a ? o.insertBefore(e, a) : o ? o.appendChild(e) : Gr.removeChild(e))), t && s.length > 6 ? [s[0], s[1], s[4], s[5], s[12], s[13]] : s);
}, Sa = function(e, t, r, i, s, o) {
  var a = e._gsap, l = s || Cl(e, !0), u = a.xOrigin || 0, c = a.yOrigin || 0, h = a.xOffset || 0, d = a.yOffset || 0, f = l[0], g = l[1], p = l[2], m = l[3], x = l[4], T = l[5], w = t.split(" "), v = parseFloat(w[0]) || 0, b = parseFloat(w[1]) || 0, D, _, M, A;
  r ? l !== es && (_ = f * m - g * p) && (M = v * (m / _) + b * (-p / _) + (p * T - m * x) / _, A = v * (-g / _) + b * (f / _) - (f * T - g * x) / _, v = M, b = A) : (D = Qf(e), v = D.x + (~w[0].indexOf("%") ? v / 100 * D.width : v), b = D.y + (~(w[1] || w[0]).indexOf("%") ? b / 100 * D.height : b)), i || i !== !1 && a.smooth ? (x = v - u, T = b - c, a.xOffset = h + (x * f + T * p) - x, a.yOffset = d + (x * g + T * m) - T) : a.xOffset = a.yOffset = 0, a.xOrigin = v, a.yOrigin = b, a.smooth = !!i, a.origin = t, a.originIsAbsolute = !!r, e.style[Lt] = "0px 0px", o && (Yn(o, a, "xOrigin", u, v), Yn(o, a, "yOrigin", c, b), Yn(o, a, "xOffset", h, a.xOffset), Yn(o, a, "yOffset", d, a.yOffset)), e.setAttribute("data-svg-origin", v + " " + b);
}, ts = function(e, t) {
  var r = e._gsap || new Bf(e);
  if ("x" in r && !t && !r.uncache)
    return r;
  var i = e.style, s = r.scaleX < 0, o = "px", a = "deg", l = getComputedStyle(e), u = Ut(e, Lt) || "0", c, h, d, f, g, p, m, x, T, w, v, b, D, _, M, A, S, R, P, V, z, K, X, F, Z, te, y, G, Se, be, ne, $;
  return c = h = d = p = m = x = T = w = v = 0, f = g = 1, r.svg = !!(e.getCTM && eh(e)), l.translate && ((l.translate !== "none" || l.scale !== "none" || l.rotate !== "none") && (i[Be] = (l.translate !== "none" ? "translate3d(" + (l.translate + " 0 0").split(" ").slice(0, 3).join(", ") + ") " : "") + (l.rotate !== "none" ? "rotate(" + l.rotate + ") " : "") + (l.scale !== "none" ? "scale(" + l.scale.split(" ").join(",") + ") " : "") + (l[Be] !== "none" ? l[Be] : "")), i.scale = i.rotate = i.translate = "none"), _ = Cl(e, r.svg), r.svg && (r.uncache ? (Z = e.getBBox(), u = r.xOrigin - Z.x + "px " + (r.yOrigin - Z.y) + "px", F = "") : F = !t && e.getAttribute("data-svg-origin"), Sa(e, F || u, !!F || r.originIsAbsolute, r.smooth !== !1, _)), b = r.xOrigin || 0, D = r.yOrigin || 0, _ !== es && (R = _[0], P = _[1], V = _[2], z = _[3], c = K = _[4], h = X = _[5], _.length === 6 ? (f = Math.sqrt(R * R + P * P), g = Math.sqrt(z * z + V * V), p = R || P ? Or(P, R) * ar : 0, T = V || z ? Or(V, z) * ar + p : 0, T && (g *= Math.abs(Math.cos(T * Hr))), r.svg && (c -= b - (b * R + D * V), h -= D - (b * P + D * z))) : ($ = _[6], be = _[7], y = _[8], G = _[9], Se = _[10], ne = _[11], c = _[12], h = _[13], d = _[14], M = Or($, Se), m = M * ar, M && (A = Math.cos(-M), S = Math.sin(-M), F = K * A + y * S, Z = X * A + G * S, te = $ * A + Se * S, y = K * -S + y * A, G = X * -S + G * A, Se = $ * -S + Se * A, ne = be * -S + ne * A, K = F, X = Z, $ = te), M = Or(-V, Se), x = M * ar, M && (A = Math.cos(-M), S = Math.sin(-M), F = R * A - y * S, Z = P * A - G * S, te = V * A - Se * S, ne = z * S + ne * A, R = F, P = Z, V = te), M = Or(P, R), p = M * ar, M && (A = Math.cos(M), S = Math.sin(M), F = R * A + P * S, Z = K * A + X * S, P = P * A - R * S, X = X * A - K * S, R = F, K = Z), m && Math.abs(m) + Math.abs(p) > 359.9 && (m = p = 0, x = 180 - x), f = qe(Math.sqrt(R * R + P * P + V * V)), g = qe(Math.sqrt(X * X + $ * $)), M = Or(K, X), T = Math.abs(M) > 2e-4 ? M * ar : 0, v = ne ? 1 / (ne < 0 ? -ne : ne) : 0), r.svg && (F = e.getAttribute("transform"), r.forceCSS = e.setAttribute("transform", "") || !nh(Ut(e, Be)), F && e.setAttribute("transform", F))), Math.abs(T) > 90 && Math.abs(T) < 270 && (s ? (f *= -1, T += p <= 0 ? 180 : -180, p += p <= 0 ? 180 : -180) : (g *= -1, T += T <= 0 ? 180 : -180)), t = t || r.uncache, r.x = c - ((r.xPercent = c && (!t && r.xPercent || (Math.round(e.offsetWidth / 2) === Math.round(-c) ? -50 : 0))) ? e.offsetWidth * r.xPercent / 100 : 0) + o, r.y = h - ((r.yPercent = h && (!t && r.yPercent || (Math.round(e.offsetHeight / 2) === Math.round(-h) ? -50 : 0))) ? e.offsetHeight * r.yPercent / 100 : 0) + o, r.z = d + o, r.scaleX = qe(f), r.scaleY = qe(g), r.rotation = qe(p) + a, r.rotationX = qe(m) + a, r.rotationY = qe(x) + a, r.skewX = T + a, r.skewY = w + a, r.transformPerspective = v + o, (r.zOrigin = parseFloat(u.split(" ")[2]) || !t && r.zOrigin || 0) && (i[Lt] = eo(u)), r.xOffset = r.yOffset = 0, r.force3D = qt.force3D, r.renderTransform = r.svg ? Tg : Jf ? rh : xg, r.uncache = 0, r;
}, eo = function(e) {
  return (e = e.split(" "))[0] + " " + e[1];
}, Yo = function(e, t, r) {
  var i = yt(t);
  return qe(parseFloat(t) + parseFloat(Jn(e, "x", r + "px", i))) + i;
}, xg = function(e, t) {
  t.z = "0px", t.rotationY = t.rotationX = "0deg", t.force3D = 0, rh(e, t);
}, sr = "0deg", mi = "0px", or = ") ", rh = function(e, t) {
  var r = t || this, i = r.xPercent, s = r.yPercent, o = r.x, a = r.y, l = r.z, u = r.rotation, c = r.rotationY, h = r.rotationX, d = r.skewX, f = r.skewY, g = r.scaleX, p = r.scaleY, m = r.transformPerspective, x = r.force3D, T = r.target, w = r.zOrigin, v = "", b = x === "auto" && e && e !== 1 || x === !0;
  if (w && (h !== sr || c !== sr)) {
    var D = parseFloat(c) * Hr, _ = Math.sin(D), M = Math.cos(D), A;
    D = parseFloat(h) * Hr, A = Math.cos(D), o = Yo(T, o, _ * A * -w), a = Yo(T, a, -Math.sin(D) * -w), l = Yo(T, l, M * A * -w + w);
  }
  m !== mi && (v += "perspective(" + m + or), (i || s) && (v += "translate(" + i + "%, " + s + "%) "), (b || o !== mi || a !== mi || l !== mi) && (v += l !== mi || b ? "translate3d(" + o + ", " + a + ", " + l + ") " : "translate(" + o + ", " + a + or), u !== sr && (v += "rotate(" + u + or), c !== sr && (v += "rotateY(" + c + or), h !== sr && (v += "rotateX(" + h + or), (d !== sr || f !== sr) && (v += "skew(" + d + ", " + f + or), (g !== 1 || p !== 1) && (v += "scale(" + g + ", " + p + or), T.style[Be] = v || "translate(0, 0)";
}, Tg = function(e, t) {
  var r = t || this, i = r.xPercent, s = r.yPercent, o = r.x, a = r.y, l = r.rotation, u = r.skewX, c = r.skewY, h = r.scaleX, d = r.scaleY, f = r.target, g = r.xOrigin, p = r.yOrigin, m = r.xOffset, x = r.yOffset, T = r.forceCSS, w = parseFloat(o), v = parseFloat(a), b, D, _, M, A;
  l = parseFloat(l), u = parseFloat(u), c = parseFloat(c), c && (c = parseFloat(c), u += c, l += c), l || u ? (l *= Hr, u *= Hr, b = Math.cos(l) * h, D = Math.sin(l) * h, _ = Math.sin(l - u) * -d, M = Math.cos(l - u) * d, u && (c *= Hr, A = Math.tan(u - c), A = Math.sqrt(1 + A * A), _ *= A, M *= A, c && (A = Math.tan(c), A = Math.sqrt(1 + A * A), b *= A, D *= A)), b = qe(b), D = qe(D), _ = qe(_), M = qe(M)) : (b = h, M = d, D = _ = 0), (w && !~(o + "").indexOf("px") || v && !~(a + "").indexOf("px")) && (w = Jn(f, "x", o, "px"), v = Jn(f, "y", a, "px")), (g || p || m || x) && (w = qe(w + g - (g * b + p * _) + m), v = qe(v + p - (g * D + p * M) + x)), (i || s) && (A = f.getBBox(), w = qe(w + i / 100 * A.width), v = qe(v + s / 100 * A.height)), A = "matrix(" + b + "," + D + "," + _ + "," + M + "," + w + "," + v + ")", f.setAttribute("transform", A), T && (f.style[Be] = A);
}, wg = function(e, t, r, i, s) {
  var o = 360, a = ot(s), l = parseFloat(s) * (a && ~s.indexOf("rad") ? ar : 1), u = l - i, c = i + u + "deg", h, d;
  return a && (h = s.split("_")[1], h === "short" && (u %= o, u !== u % (o / 2) && (u += u < 0 ? o : -o)), h === "cw" && u < 0 ? u = (u + o * Cu) % o - ~~(u / o) * o : h === "ccw" && u > 0 && (u = (u - o * Cu) % o - ~~(u / o) * o)), e._pt = d = new It(e._pt, t, r, i, u, sg), d.e = c, d.u = "deg", e._props.push(r), d;
}, Fu = function(e, t) {
  for (var r in t)
    e[r] = t[r];
  return e;
}, Sg = function(e, t, r) {
  var i = Fu({}, r._gsap), s = "perspective,force3D,transformOrigin,svgOrigin", o = r.style, a, l, u, c, h, d, f, g;
  i.svg ? (u = r.getAttribute("transform"), r.setAttribute("transform", ""), o[Be] = t, a = ts(r, 1), Zn(r, Be), r.setAttribute("transform", u)) : (u = getComputedStyle(r)[Be], o[Be] = t, a = ts(r, 1), o[Be] = u);
  for (l in In)
    u = i[l], c = a[l], u !== c && s.indexOf(l) < 0 && (f = yt(u), g = yt(c), h = f !== g ? Jn(r, l, u, g) : parseFloat(u), d = parseFloat(c), e._pt = new It(e._pt, a, l, h, d - h, xa), e._pt.u = g || 0, e._props.push(l));
  Fu(a, i);
};
Ft("padding,margin,Width,Radius", function(n, e) {
  var t = "Top", r = "Right", i = "Bottom", s = "Left", o = (e < 3 ? [t, r, i, s] : [t + s, t + r, i + r, i + s]).map(function(a) {
    return e < 2 ? n + a : "border" + a + n;
  });
  Qs[e > 1 ? "border" + n : n] = function(a, l, u, c, h) {
    var d, f;
    if (arguments.length < 4)
      return d = o.map(function(g) {
        return Cn(a, g, u);
      }), f = d.join(" "), f.split(d[0]).length === 5 ? d[0] : f;
    d = (c + "").split(" "), f = {}, o.forEach(function(g, p) {
      return f[g] = d[p] = d[p] || d[(p - 1) / 2 | 0];
    }), a.init(l, f, h);
  };
});
var ih = {
  name: "css",
  register: wa,
  targetTest: function(e) {
    return e.style && e.nodeType;
  },
  init: function(e, t, r, i, s) {
    var o = this._props, a = e.style, l = r.vars.startAt, u, c, h, d, f, g, p, m, x, T, w, v, b, D, _, M, A;
    Sl || wa(), this.styles = this.styles || Zf(e), M = this.styles.props, this.tween = r;
    for (p in t)
      if (p !== "autoRound" && (c = t[p], !(Wt[p] && Wf(p, t, r, i, e, s)))) {
        if (f = typeof c, g = Qs[p], f === "function" && (c = c.call(r, i, e, s), f = typeof c), f === "string" && ~c.indexOf("random(") && (c = ji(c)), g)
          g(this, e, p, c, r) && (_ = 1);
        else if (p.substr(0, 2) === "--")
          u = (getComputedStyle(e).getPropertyValue(p) + "").trim(), c += "", qn.lastIndex = 0, qn.test(u) || (m = yt(u), x = yt(c), x ? m !== x && (u = Jn(e, p, u, x) + x) : m && (c += m)), this.add(a, "setProperty", u, c, i, s, 0, 0, p), o.push(p), M.push(p, 0, a[p]);
        else if (f !== "undefined") {
          if (l && p in l ? (u = typeof l[p] == "function" ? l[p].call(r, i, e, s) : l[p], ot(u) && ~u.indexOf("random(") && (u = ji(u)), yt(u + "") || u === "auto" || (u += qt.units[p] || yt(Cn(e, p)) || ""), (u + "").charAt(1) === "=" && (u = Cn(e, p))) : u = Cn(e, p), d = parseFloat(u), T = f === "string" && c.charAt(1) === "=" && c.substr(0, 2), T && (c = c.substr(2)), h = parseFloat(c), p in _n && (p === "autoAlpha" && (d === 1 && Cn(e, "visibility") === "hidden" && h && (d = 0), M.push("visibility", 0, a.visibility), Yn(this, a, "visibility", d ? "inherit" : "hidden", h ? "inherit" : "hidden", !h)), p !== "scale" && p !== "transform" && (p = _n[p], ~p.indexOf(",") && (p = p.split(",")[0]))), w = p in In, w) {
            if (this.styles.save(p), A = c, f === "string" && c.substring(0, 6) === "var(--") {
              if (c = Ut(e, c.substring(4, c.indexOf(")"))), c.substring(0, 5) === "calc(") {
                var S = e.style.perspective;
                e.style.perspective = c, c = Ut(e, "perspective"), S ? e.style.perspective = S : Zn(e, "perspective");
              }
              h = parseFloat(c);
            }
            if (v || (b = e._gsap, b.renderTransform && !t.parseTransform || ts(e, t.parseTransform), D = t.smoothOrigin !== !1 && b.smooth, v = this._pt = new It(this._pt, a, Be, 0, 1, b.renderTransform, b, 0, -1), v.dep = 1), p === "scale")
              this._pt = new It(this._pt, b, "scaleY", b.scaleY, (T ? Kr(b.scaleY, T + h) : h) - b.scaleY || 0, xa), this._pt.u = 0, o.push("scaleY", p), p += "X";
            else if (p === "transformOrigin") {
              M.push(Lt, 0, a[Lt]), c = vg(c), b.svg ? Sa(e, c, 0, D, 0, this) : (x = parseFloat(c.split(" ")[2]) || 0, x !== b.zOrigin && Yn(this, b, "zOrigin", b.zOrigin, x), Yn(this, a, p, eo(u), eo(c)));
              continue;
            } else if (p === "svgOrigin") {
              Sa(e, c, 1, D, 0, this);
              continue;
            } else if (p in th) {
              wg(this, b, p, d, T ? Kr(d, T + c) : c);
              continue;
            } else if (p === "smoothOrigin") {
              Yn(this, b, "smooth", b.smooth, c);
              continue;
            } else if (p === "force3D") {
              b[p] = c;
              continue;
            } else if (p === "transform") {
              Sg(this, c, e);
              continue;
            }
          } else p in a || (p = li(p) || p);
          if (w || (h || h === 0) && (d || d === 0) && !ig.test(c) && p in a)
            m = (u + "").substr((d + "").length), h || (h = 0), x = yt(c) || (p in qt.units ? qt.units[p] : m), m !== x && (d = Jn(e, p, u, x)), this._pt = new It(this._pt, w ? b : a, p, d, (T ? Kr(d, T + h) : h) - d, !w && (x === "px" || p === "zIndex") && t.autoRound !== !1 ? lg : xa), this._pt.u = x || 0, w && A !== c ? (this._pt.b = u, this._pt.e = A, this._pt.r = ag) : m !== x && x !== "%" && (this._pt.b = u, this._pt.r = og);
          else if (p in a)
            yg.call(this, e, p, u, T ? T + c : c);
          else if (p in e)
            this.add(e, p, u || e[p], T ? T + c : c, i, s);
          else if (p !== "parseTransform") {
            pl(p, c);
            continue;
          }
          w || (p in a ? M.push(p, 0, a[p]) : typeof e[p] == "function" ? M.push(p, 2, e[p]()) : M.push(p, 1, u || e[p])), o.push(p);
        }
      }
    _ && qf(this);
  },
  render: function(e, t) {
    if (t.tween._time || !Al())
      for (var r = t._pt; r; )
        r.r(e, r.d), r = r._next;
    else
      t.styles.revert();
  },
  get: Cn,
  aliases: _n,
  getSetter: function(e, t, r) {
    var i = _n[t];
    return i && i.indexOf(",") < 0 && (t = i), t in In && t !== Lt && (e._gsap.x || Cn(e, "x")) ? r && Mu === r ? t === "scale" ? hg : fg : (Mu = r || {}) && (t === "scale" ? dg : pg) : e.style && !fl(e.style[t]) ? ug : ~t.indexOf("-") ? cg : Tl(e, t);
  },
  core: {
    _removeProperty: Zn,
    _getMatrix: Cl
  }
};
Nt.utils.checkPrefix = li;
Nt.core.getStyleSaver = Zf;
(function(n, e, t, r) {
  var i = Ft(n + "," + e + "," + t, function(s) {
    In[s] = 1;
  });
  Ft(e, function(s) {
    qt.units[s] = "deg", th[s] = 1;
  }), _n[i[13]] = n + "," + e, Ft(r, function(s) {
    var o = s.split(":");
    _n[o[1]] = i[o[0]];
  });
})("x,y,z,scale,scaleX,scaleY,xPercent,yPercent", "rotation,rotationX,rotationY,skewX,skewY", "transform,transformOrigin,svgOrigin,force3D,smoothOrigin,transformPerspective", "0:translateX,1:translateY,2:translateZ,8:rotate,8:rotationZ,8:rotateZ,9:rotateX,10:rotateY");
Ft("x,y,z,top,right,bottom,left,width,height,fontSize,padding,margin,perspective", function(n) {
  qt.units[n] = "px";
});
Nt.registerPlugin(ih);
var kt = Nt.registerPlugin(ih) || Nt;
kt.core.Tween;
function Ag(n, e) {
  for (var t = 0; t < e.length; t++) {
    var r = e[t];
    r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(n, r.key, r);
  }
}
function Mg(n, e, t) {
  return e && Ag(n.prototype, e), n;
}
var ft, Ns, Ot, $n, Xn, jr, sh, lr, Zr, oh, Pn, an, ah, lh = function() {
  return ft || typeof window < "u" && (ft = window.gsap) && ft.registerPlugin && ft;
}, uh = 1, $r = [], de = [], vn = [], Oi = Date.now, Aa = function(e, t) {
  return t;
}, Cg = function() {
  var e = Zr.core, t = e.bridge || {}, r = e._scrollers, i = e._proxies;
  r.push.apply(r, de), i.push.apply(i, vn), de = r, vn = i, Aa = function(o, a) {
    return t[o](a);
  };
}, Kn = function(e, t) {
  return ~vn.indexOf(e) && vn[vn.indexOf(e) + 1][t];
}, Ri = function(e) {
  return !!~oh.indexOf(e);
}, wt = function(e, t, r, i, s) {
  return e.addEventListener(t, r, {
    passive: i !== !1,
    capture: !!s
  });
}, Tt = function(e, t, r, i) {
  return e.removeEventListener(t, r, !!i);
}, ys = "scrollLeft", vs = "scrollTop", Ma = function() {
  return Pn && Pn.isPressed || de.cache++;
}, to = function(e, t) {
  var r = function i(s) {
    if (s || s === 0) {
      uh && Ot.history.scrollRestoration !== "manual" && (Ot.history.scrollRestoration = "manual");
      var o = Pn && Pn.isPressed;
      s = i.v = Math.round(s) || (Pn && Pn.iOS ? 1 : 0), e(s), i.cacheID = de.cache, o && Aa("ss", s);
    } else (t || de.cache !== i.cacheID || Aa("ref")) && (i.cacheID = de.cache, i.v = e());
    return i.v + i.offset;
  };
  return r.offset = 0, e && r;
}, Ct = {
  s: ys,
  p: "left",
  p2: "Left",
  os: "right",
  os2: "Right",
  d: "width",
  d2: "Width",
  a: "x",
  sc: to(function(n) {
    return arguments.length ? Ot.scrollTo(n, et.sc()) : Ot.pageXOffset || $n[ys] || Xn[ys] || jr[ys] || 0;
  })
}, et = {
  s: vs,
  p: "top",
  p2: "Top",
  os: "bottom",
  os2: "Bottom",
  d: "height",
  d2: "Height",
  a: "y",
  op: Ct,
  sc: to(function(n) {
    return arguments.length ? Ot.scrollTo(Ct.sc(), n) : Ot.pageYOffset || $n[vs] || Xn[vs] || jr[vs] || 0;
  })
}, Pt = function(e, t) {
  return (t && t._ctx && t._ctx.selector || ft.utils.toArray)(e)[0] || (typeof e == "string" && ft.config().nullTargetWarn !== !1 ? console.warn("Element not found:", e) : null);
}, Dg = function(e, t) {
  for (var r = t.length; r--; )
    if (t[r] === e || t[r].contains(e))
      return !0;
  return !1;
}, Qn = function(e, t) {
  var r = t.s, i = t.sc;
  Ri(e) && (e = $n.scrollingElement || Xn);
  var s = de.indexOf(e), o = i === et.sc ? 1 : 2;
  !~s && (s = de.push(e) - 1), de[s + o] || wt(e, "scroll", Ma);
  var a = de[s + o], l = a || (de[s + o] = to(Kn(e, r), !0) || (Ri(e) ? i : to(function(u) {
    return arguments.length ? e[r] = u : e[r];
  })));
  return l.target = e, a || (l.smooth = ft.getProperty(e, "scrollBehavior") === "smooth"), l;
}, Ca = function(e, t, r) {
  var i = e, s = e, o = Oi(), a = o, l = t || 50, u = Math.max(500, l * 3), c = function(g, p) {
    var m = Oi();
    p || m - o > l ? (s = i, i = g, a = o, o = m) : r ? i += g : i = s + (g - s) / (m - a) * (o - a);
  }, h = function() {
    s = i = r ? 0 : i, a = o = 0;
  }, d = function(g) {
    var p = a, m = s, x = Oi();
    return (g || g === 0) && g !== i && c(g), o === a || x - a > u ? 0 : (i + (r ? m : -m)) / ((r ? x : o) - p) * 1e3;
  };
  return {
    update: c,
    reset: h,
    getVelocity: d
  };
}, _i = function(e, t) {
  return t && !e._gsapAllow && e.cancelable !== !1 && e.preventDefault(), e.changedTouches ? e.changedTouches[0] : e;
}, Iu = function(e) {
  var t = Math.max.apply(Math, e), r = Math.min.apply(Math, e);
  return Math.abs(t) >= Math.abs(r) ? t : r;
}, ch = function() {
  Zr = ft.core.globals().ScrollTrigger, Zr && Zr.core && Cg();
}, fh = function(e) {
  return ft = e || lh(), !Ns && ft && typeof document < "u" && document.body && (Ot = window, $n = document, Xn = $n.documentElement, jr = $n.body, oh = [Ot, $n, Xn, jr], ft.utils.clamp, ah = ft.core.context || function() {
  }, lr = "onpointerenter" in jr ? "pointer" : "mouse", sh = Ke.isTouch = Ot.matchMedia && Ot.matchMedia("(hover: none), (pointer: coarse)").matches ? 1 : "ontouchstart" in Ot || navigator.maxTouchPoints > 0 || navigator.msMaxTouchPoints > 0 ? 2 : 0, an = Ke.eventTypes = ("ontouchstart" in Xn ? "touchstart,touchmove,touchcancel,touchend" : "onpointerdown" in Xn ? "pointerdown,pointermove,pointercancel,pointerup" : "mousedown,mousemove,mouseup,mouseup").split(","), setTimeout(function() {
    return uh = 0;
  }, 500), Ns = 1), Zr || ch(), Ns;
};
Ct.op = et;
de.cache = 0;
var Ke = /* @__PURE__ */ (function() {
  function n(t) {
    this.init(t);
  }
  var e = n.prototype;
  return e.init = function(r) {
    Ns || fh(ft) || console.warn("Please gsap.registerPlugin(Observer)"), Zr || ch();
    var i = r.tolerance, s = r.dragMinimum, o = r.type, a = r.target, l = r.lineHeight, u = r.debounce, c = r.preventDefault, h = r.onStop, d = r.onStopDelay, f = r.ignore, g = r.wheelSpeed, p = r.event, m = r.onDragStart, x = r.onDragEnd, T = r.onDrag, w = r.onPress, v = r.onRelease, b = r.onRight, D = r.onLeft, _ = r.onUp, M = r.onDown, A = r.onChangeX, S = r.onChangeY, R = r.onChange, P = r.onToggleX, V = r.onToggleY, z = r.onHover, K = r.onHoverEnd, X = r.onMove, F = r.ignoreCheck, Z = r.isNormalizer, te = r.onGestureStart, y = r.onGestureEnd, G = r.onWheel, Se = r.onEnable, be = r.onDisable, ne = r.onClick, $ = r.scrollSpeed, E = r.capture, k = r.allowClicks, I = r.lockAxis, O = r.onLockAxis;
    this.target = a = Pt(a) || Xn, this.vars = r, f && (f = ft.utils.toArray(f)), i = i || 1e-9, s = s || 0, g = g || 1, $ = $ || 1, o = o || "wheel,touch,pointer", u = u !== !1, l || (l = parseFloat(Ot.getComputedStyle(jr).lineHeight) || 22);
    var pe, B, ce, U, H, q, oe, C = this, ye = 0, Re = 0, Oe = r.passive || !c && r.passive !== !1, ae = Qn(a, Ct), ke = Qn(a, et), Ae = ae(), Te = ke(), le = ~o.indexOf("touch") && !~o.indexOf("pointer") && an[0] === "pointerdown", at = Ri(a), De = a.ownerDocument || $n, We = [0, 0, 0], lt = [0, 0, 0], Ht = 0, J = function() {
      return Ht = Oi();
    }, L = function(Q, xe) {
      return (C.event = Q) && f && Dg(Q.target, f) || xe && le && Q.pointerType !== "touch" || F && F(Q, xe);
    }, ve = function() {
      C._vx.reset(), C._vy.reset(), B.pause(), h && h(C);
    }, ge = function() {
      var Q = C.deltaX = Iu(We), xe = C.deltaY = Iu(lt), N = Math.abs(Q) >= i, re = Math.abs(xe) >= i;
      R && (N || re) && R(C, Q, xe, We, lt), N && (b && C.deltaX > 0 && b(C), D && C.deltaX < 0 && D(C), A && A(C), P && C.deltaX < 0 != ye < 0 && P(C), ye = C.deltaX, We[0] = We[1] = We[2] = 0), re && (M && C.deltaY > 0 && M(C), _ && C.deltaY < 0 && _(C), S && S(C), V && C.deltaY < 0 != Re < 0 && V(C), Re = C.deltaY, lt[0] = lt[1] = lt[2] = 0), (U || ce) && (X && X(C), ce && (m && ce === 1 && m(C), T && T(C), ce = 0), U = !1), q && !(q = !1) && O && O(C), H && (G(C), H = !1), pe = 0;
    }, Fe = function(Q, xe, N) {
      We[N] += Q, lt[N] += xe, C._vx.update(Q), C._vy.update(xe), u ? pe || (pe = requestAnimationFrame(ge)) : ge();
    }, Ge = function(Q, xe) {
      I && !oe && (C.axis = oe = Math.abs(Q) > Math.abs(xe) ? "x" : "y", q = !0), oe !== "y" && (We[2] += Q, C._vx.update(Q, !0)), oe !== "x" && (lt[2] += xe, C._vy.update(xe, !0)), u ? pe || (pe = requestAnimationFrame(ge)) : ge();
    }, Xe = function(Q) {
      if (!L(Q, 1)) {
        Q = _i(Q, c);
        var xe = Q.clientX, N = Q.clientY, re = xe - C.x, j = N - C.y, ie = C.isDragging;
        C.x = xe, C.y = N, (ie || (re || j) && (Math.abs(C.startX - xe) >= s || Math.abs(C.startY - N) >= s)) && (ce || (ce = ie ? 2 : 1), ie || (C.isDragging = !0), Ge(re, j));
      }
    }, Ze = C.onPress = function(se) {
      L(se, 1) || se && se.button || (C.axis = oe = null, B.pause(), C.isPressed = !0, se = _i(se), ye = Re = 0, C.startX = C.x = se.clientX, C.startY = C.y = se.clientY, C._vx.reset(), C._vy.reset(), wt(Z ? a : De, an[1], Xe, Oe, !0), C.deltaX = C.deltaY = 0, w && w(C));
    }, ee = C.onRelease = function(se) {
      if (!L(se, 1)) {
        Tt(Z ? a : De, an[1], Xe, !0);
        var Q = !isNaN(C.y - C.startY), xe = C.isDragging, N = xe && (Math.abs(C.x - C.startX) > 3 || Math.abs(C.y - C.startY) > 3), re = _i(se);
        !N && Q && (C._vx.reset(), C._vy.reset(), c && k && ft.delayedCall(0.08, function() {
          if (Oi() - Ht > 300 && !se.defaultPrevented) {
            if (se.target.click)
              se.target.click();
            else if (De.createEvent) {
              var j = De.createEvent("MouseEvents");
              j.initMouseEvent("click", !0, !0, Ot, 1, re.screenX, re.screenY, re.clientX, re.clientY, !1, !1, !1, !1, 0, null), se.target.dispatchEvent(j);
            }
          }
        })), C.isDragging = C.isGesturing = C.isPressed = !1, h && xe && !Z && B.restart(!0), ce && ge(), x && xe && x(C), v && v(C, N);
      }
    }, Dt = function(Q) {
      return Q.touches && Q.touches.length > 1 && (C.isGesturing = !0) && te(Q, C.isDragging);
    }, xt = function() {
      return (C.isGesturing = !1) || y(C);
    }, rn = function(Q) {
      if (!L(Q)) {
        var xe = ae(), N = ke();
        Fe((xe - Ae) * $, (N - Te) * $, 1), Ae = xe, Te = N, h && B.restart(!0);
      }
    }, sn = function(Q) {
      if (!L(Q)) {
        Q = _i(Q, c), G && (H = !0);
        var xe = (Q.deltaMode === 1 ? l : Q.deltaMode === 2 ? Ot.innerHeight : 1) * g;
        Fe(Q.deltaX * xe, Q.deltaY * xe, 0), h && !Z && B.restart(!0);
      }
    }, rr = function(Q) {
      if (!L(Q)) {
        var xe = Q.clientX, N = Q.clientY, re = xe - C.x, j = N - C.y;
        C.x = xe, C.y = N, U = !0, h && B.restart(!0), (re || j) && Ge(re, j);
      }
    }, kr = function(Q) {
      C.event = Q, z(C);
    }, Sn = function(Q) {
      C.event = Q, K(C);
    }, di = function(Q) {
      return L(Q) || _i(Q, c) && ne(C);
    };
    B = C._dc = ft.delayedCall(d || 0.25, ve).pause(), C.deltaX = C.deltaY = 0, C._vx = Ca(0, 50, !0), C._vy = Ca(0, 50, !0), C.scrollX = ae, C.scrollY = ke, C.isDragging = C.isGesturing = C.isPressed = !1, ah(this), C.enable = function(se) {
      return C.isEnabled || (wt(at ? De : a, "scroll", Ma), o.indexOf("scroll") >= 0 && wt(at ? De : a, "scroll", rn, Oe, E), o.indexOf("wheel") >= 0 && wt(a, "wheel", sn, Oe, E), (o.indexOf("touch") >= 0 && sh || o.indexOf("pointer") >= 0) && (wt(a, an[0], Ze, Oe, E), wt(De, an[2], ee), wt(De, an[3], ee), k && wt(a, "click", J, !0, !0), ne && wt(a, "click", di), te && wt(De, "gesturestart", Dt), y && wt(De, "gestureend", xt), z && wt(a, lr + "enter", kr), K && wt(a, lr + "leave", Sn), X && wt(a, lr + "move", rr)), C.isEnabled = !0, C.isDragging = C.isGesturing = C.isPressed = U = ce = !1, C._vx.reset(), C._vy.reset(), Ae = ae(), Te = ke(), se && se.type && Ze(se), Se && Se(C)), C;
    }, C.disable = function() {
      C.isEnabled && ($r.filter(function(se) {
        return se !== C && Ri(se.target);
      }).length || Tt(at ? De : a, "scroll", Ma), C.isPressed && (C._vx.reset(), C._vy.reset(), Tt(Z ? a : De, an[1], Xe, !0)), Tt(at ? De : a, "scroll", rn, E), Tt(a, "wheel", sn, E), Tt(a, an[0], Ze, E), Tt(De, an[2], ee), Tt(De, an[3], ee), Tt(a, "click", J, !0), Tt(a, "click", di), Tt(De, "gesturestart", Dt), Tt(De, "gestureend", xt), Tt(a, lr + "enter", kr), Tt(a, lr + "leave", Sn), Tt(a, lr + "move", rr), C.isEnabled = C.isPressed = C.isDragging = !1, be && be(C));
    }, C.kill = C.revert = function() {
      C.disable();
      var se = $r.indexOf(C);
      se >= 0 && $r.splice(se, 1), Pn === C && (Pn = 0);
    }, $r.push(C), Z && Ri(a) && (Pn = C), C.enable(p);
  }, Mg(n, [{
    key: "velocityX",
    get: function() {
      return this._vx.getVelocity();
    }
  }, {
    key: "velocityY",
    get: function() {
      return this._vy.getVelocity();
    }
  }]), n;
})();
Ke.version = "3.15.1";
Ke.create = function(n) {
  return new Ke(n);
};
Ke.register = fh;
Ke.getAll = function() {
  return $r.slice();
};
Ke.getById = function(n) {
  return $r.filter(function(e) {
    return e.vars.id === n;
  })[0];
};
lh() && ft.registerPlugin(Ke);
var W, zr, he, Me, Yt, we, Dl, no, ns, Fi, Si, bs, mt, So, Da, At, Lu, Nu, Br, hh, $o, dh, St, Pa, ph, gh, zn, Ea, Pl, Jr, El, Gn, ka, Xo, xs = 1, _t = Date.now, Uo = _t(), tn = 0, Ai = 0, Vu = function(e, t, r) {
  var i = Bt(e) && (e.substr(0, 6) === "clamp(" || e.indexOf("max") > -1);
  return r["_" + t + "Clamp"] = i, i ? e.substr(6, e.length - 7) : e;
}, zu = function(e, t) {
  return t && (!Bt(e) || e.substr(0, 6) !== "clamp(") ? "clamp(" + e + ")" : e;
}, Pg = function n() {
  return Ai && requestAnimationFrame(n);
}, Bu = function() {
  return So = 1;
}, Wu = function() {
  return So = 0;
}, gn = function(e) {
  return e;
}, Mi = function(e) {
  return Math.round(e * 1e5) / 1e5 || 0;
}, mh = function() {
  return typeof window < "u";
}, _h = function() {
  return W || mh() && (W = window.gsap) && W.registerPlugin && W;
}, Cr = function(e) {
  return !!~Dl.indexOf(e);
}, yh = function(e) {
  return (e === "Height" ? El : he["inner" + e]) || Yt["client" + e] || we["client" + e];
}, vh = function(e) {
  return Kn(e, "getBoundingClientRect") || (Cr(e) ? function() {
    return Ys.width = he.innerWidth, Ys.height = El, Ys;
  } : function() {
    return Dn(e);
  });
}, Eg = function(e, t, r) {
  var i = r.d, s = r.d2, o = r.a;
  return (o = Kn(e, "getBoundingClientRect")) ? function() {
    return o()[i];
  } : function() {
    return (t ? yh(s) : e["client" + s]) || 0;
  };
}, kg = function(e, t) {
  return !t || ~vn.indexOf(e) ? vh(e) : function() {
    return Ys;
  };
}, yn = function(e, t) {
  var r = t.s, i = t.d2, s = t.d, o = t.a;
  return Math.max(0, (r = "scroll" + i) && (o = Kn(e, r)) ? o() - vh(e)()[s] : Cr(e) ? (Yt[r] || we[r]) - yh(i) : e[r] - e["offset" + i]);
}, Ts = function(e, t) {
  for (var r = 0; r < Br.length; r += 3)
    (!t || ~t.indexOf(Br[r + 1])) && e(Br[r], Br[r + 1], Br[r + 2]);
}, Bt = function(e) {
  return typeof e == "string";
}, vt = function(e) {
  return typeof e == "function";
}, Ci = function(e) {
  return typeof e == "number";
}, ur = function(e) {
  return typeof e == "object";
}, yi = function(e, t, r) {
  return e && e.progress(t ? 0 : 1) && r && e.pause();
}, Rr = function(e, t, r) {
  if (e.enabled) {
    var i = e._ctx ? e._ctx.add(function() {
      return t(e, r);
    }) : t(e, r);
    i && i.totalTime && (e.callbackAnimation = i);
  }
}, Fr = Math.abs, bh = "left", xh = "top", kl = "right", Ol = "bottom", xr = "width", Tr = "height", Ii = "Right", Li = "Left", Ni = "Top", Vi = "Bottom", He = "padding", Zt = "margin", ui = "Width", Rl = "Height", Qe = "px", Jt = function(e) {
  return he.getComputedStyle(e.nodeType === Node.DOCUMENT_NODE ? e.scrollingElement : e);
}, Og = function(e) {
  var t = Jt(e).position;
  e.style.position = t === "absolute" || t === "fixed" ? t : "relative";
}, Yu = function(e, t) {
  for (var r in t)
    r in e || (e[r] = t[r]);
  return e;
}, Dn = function(e, t) {
  var r = t && Jt(e)[Da] !== "matrix(1, 0, 0, 1, 0, 0)" && W.to(e, {
    x: 0,
    y: 0,
    xPercent: 0,
    yPercent: 0,
    rotation: 0,
    rotationX: 0,
    rotationY: 0,
    scale: 1,
    skewX: 0,
    skewY: 0
  }).progress(1), i = e.getBoundingClientRect ? e.getBoundingClientRect() : e.scrollingElement.getBoundingClientRect();
  return r && r.progress(0).kill(), i;
}, ro = function(e, t) {
  var r = t.d2;
  return e["offset" + r] || e["client" + r] || 0;
}, Th = function(e) {
  var t = [], r = e.labels, i = e.duration(), s;
  for (s in r)
    t.push(r[s] / i);
  return t;
}, Rg = function(e) {
  return function(t) {
    return W.utils.snap(Th(e), t);
  };
}, Fl = function(e) {
  var t = W.utils.snap(e), r = Array.isArray(e) && e.slice(0).sort(function(i, s) {
    return i - s;
  });
  return r ? function(i, s, o) {
    o === void 0 && (o = 1e-3);
    var a;
    if (!s)
      return t(i);
    if (s > 0) {
      for (i -= o, a = 0; a < r.length; a++)
        if (r[a] >= i)
          return r[a];
      return r[a - 1];
    } else
      for (a = r.length, i += o; a--; )
        if (r[a] <= i)
          return r[a];
    return r[0];
  } : function(i, s, o) {
    o === void 0 && (o = 1e-3);
    var a = t(i);
    return !s || Math.abs(a - i) < o || a - i < 0 == s < 0 ? a : t(s < 0 ? i - e : i + e);
  };
}, Fg = function(e) {
  return function(t, r) {
    return Fl(Th(e))(t, r.direction);
  };
}, ws = function(e, t, r, i) {
  return r.split(",").forEach(function(s) {
    return e(t, s, i);
  });
}, st = function(e, t, r, i, s) {
  return e.addEventListener(t, r, {
    passive: !i,
    capture: !!s
  });
}, it = function(e, t, r, i) {
  return e.removeEventListener(t, r, !!i);
}, Ss = function(e, t, r) {
  r = r && r.wheelHandler, r && (e(t, "wheel", r), e(t, "touchmove", r));
}, $u = {
  startColor: "green",
  endColor: "red",
  indent: 0,
  fontSize: "16px",
  fontWeight: "normal"
}, As = {
  toggleActions: "play",
  anticipatePin: 0
}, io = {
  top: 0,
  left: 0,
  center: 0.5,
  bottom: 1,
  right: 1
}, Vs = function(e, t) {
  if (Bt(e)) {
    var r = e.indexOf("="), i = ~r ? +(e.charAt(r - 1) + 1) * parseFloat(e.substr(r + 1)) : 0;
    ~r && (e.indexOf("%") > r && (i *= t / 100), e = e.substr(0, r - 1)), e = i + (e in io ? io[e] * t : ~e.indexOf("%") ? parseFloat(e) * t / 100 : parseFloat(e) || 0);
  }
  return e;
}, Ms = function(e, t, r, i, s, o, a, l) {
  var u = s.startColor, c = s.endColor, h = s.fontSize, d = s.indent, f = s.fontWeight, g = Me.createElement("div"), p = Cr(r) || Kn(r, "pinType") === "fixed", m = e.indexOf("scroller") !== -1, x = p ? we : r.tagName === "IFRAME" ? r.contentDocument.body : r, T = e.indexOf("start") !== -1, w = T ? u : c, v = "border-color:" + w + ";font-size:" + h + ";color:" + w + ";font-weight:" + f + ";pointer-events:none;white-space:nowrap;font-family:sans-serif,Arial;z-index:1000;padding:4px 8px;border-width:0;border-style:solid;";
  return v += "position:" + ((m || l) && p ? "fixed;" : "absolute;"), (m || l || !p) && (v += (i === et ? kl : Ol) + ":" + (o + parseFloat(d)) + "px;"), a && (v += "box-sizing:border-box;text-align:left;width:" + a.offsetWidth + "px;"), g._isStart = T, g.setAttribute("class", "gsap-marker-" + e + (t ? " marker-" + t : "")), g.style.cssText = v, g.innerText = t || t === 0 ? e + "-" + t : e, x.children[0] ? x.insertBefore(g, x.children[0]) : x.appendChild(g), g._offset = g["offset" + i.op.d2], zs(g, 0, i, T), g;
}, zs = function(e, t, r, i) {
  var s = {
    display: "block"
  }, o = r[i ? "os2" : "p2"], a = r[i ? "p2" : "os2"];
  e._isFlipped = i, s[r.a + "Percent"] = i ? -100 : 0, s[r.a] = i ? "1px" : 0, s["border" + o + ui] = 1, s["border" + a + ui] = 0, s[r.p] = t + "px", W.set(e, s);
}, fe = [], Oa = {}, rs, Xu = function() {
  return _t() - tn > 34 && (rs || (rs = requestAnimationFrame(On)));
}, Ir = function() {
  (!St || !St.isPressed || St.startX > we.clientWidth) && (de.cache++, St ? rs || (rs = requestAnimationFrame(On)) : On(), tn || Pr("scrollStart"), tn = _t());
}, qo = function() {
  gh = he.innerWidth, ph = he.innerHeight;
}, Di = function(e) {
  de.cache++, (e === !0 || !mt && !dh && !Me.fullscreenElement && !Me.webkitFullscreenElement && (!Pa || gh !== he.innerWidth || Math.abs(he.innerHeight - ph) > he.innerHeight * 0.25)) && no.restart(!0);
}, Dr = {}, Ig = [], wh = function n() {
  return it(ue, "scrollEnd", n) || dr(!0);
}, Pr = function(e) {
  return Dr[e] && Dr[e].map(function(t) {
    return t();
  }) || Ig;
}, zt = [], Sh = function(e) {
  for (var t = 0; t < zt.length; t += 5)
    (!e || zt[t + 4] && zt[t + 4].query === e) && (zt[t].style.cssText = zt[t + 1], zt[t].getBBox && zt[t].setAttribute("transform", zt[t + 2] || ""), zt[t + 3].uncache = 1);
}, Ah = function() {
  de.cache++, de.forEach(function(e) {
    return vt(e) && (e.rec = e());
  });
}, Il = function(e, t) {
  var r;
  for (At = 0; At < fe.length; At++)
    r = fe[At], r && (!t || r._ctx === t) && (e ? r.kill(1) : r.revert(!0, !0));
  Gn = !0, t && Sh(t), t || Pr("revert");
}, Mh = function(e, t) {
  de.cache++, (t || !Mt) && de.forEach(function(r) {
    return vt(r) && r.cacheID++ && (r.rec = 0);
  }), Bt(e) && (Pl = e, he.history.scrollRestoration !== e && (he.history.scrollRestoration = e));
}, Mt, wr = 0, Uu, Lg = function() {
  if (Uu !== wr) {
    var e = Uu = wr;
    requestAnimationFrame(function() {
      return e === wr && dr(!0);
    });
  }
}, Ch = function() {
  we.appendChild(Jr), El = !St && Jr.offsetHeight || he.innerHeight, we.removeChild(Jr);
}, qu = function(e) {
  return ns(".gsap-marker-start, .gsap-marker-end, .gsap-marker-scroller-start, .gsap-marker-scroller-end").forEach(function(t) {
    return t.style.display = e ? "none" : "block";
  });
}, dr = function(e, t) {
  if (Yt = Me.documentElement, we = Me.body, Dl = [he, Me, Yt, we], tn && !e && !Gn) {
    st(ue, "scrollEnd", wh);
    return;
  }
  Ch(), Mt = ue.isRefreshing = !0, Gn || Ah();
  var r = Pr("refreshInit");
  hh && ue.sort(), t || Il(), de.forEach(function(i) {
    vt(i) && (i.smooth && (i.target.style.scrollBehavior = "auto"), i(0));
  }), fe.slice(0).forEach(function(i) {
    return i.refresh();
  }), Gn = !1, fe.forEach(function(i) {
    if (i._subPinOffset && i.pin) {
      var s = i.vars.horizontal ? "offsetWidth" : "offsetHeight", o = i.pin[s];
      i.revert(!0, 1), i.adjustPinSpacing(i.pin[s] - o), i.refresh();
    }
  }), ka = 1, qu(!0), fe.forEach(function(i) {
    var s = yn(i.scroller, i._dir), o = i.vars.end === "max" || i._endClamp && i.end > s, a = i._startClamp && i.start >= s;
    (o || a) && i.setPositions(a ? s - 1 : i.start, o ? Math.max(a ? s : i.start + 1, s) : i.end, !0);
  }), qu(!1), ka = 0, r.forEach(function(i) {
    return i && i.render && i.render(-1);
  }), de.forEach(function(i) {
    vt(i) && (i.smooth && requestAnimationFrame(function() {
      return i.target.style.scrollBehavior = "smooth";
    }), i.rec && i(i.rec));
  }), Mh(Pl, 1), no.pause(), wr++, Mt = 2, On(2), fe.forEach(function(i) {
    return vt(i.vars.onRefresh) && i.vars.onRefresh(i);
  }), Mt = ue.isRefreshing = !1, Pr("refresh");
}, Ra = 0, Bs = 1, zi, On = function(e) {
  if (e === 2 || !Mt && !Gn) {
    ue.isUpdating = !0, zi && zi.update(0);
    var t = fe.length, r = _t(), i = r - Uo >= 50, s = t && fe[0].scroll();
    if (Bs = Ra > s ? -1 : 1, Mt || (Ra = s), i && (tn && !So && r - tn > 200 && (tn = 0, Pr("scrollEnd")), Si = Uo, Uo = r), Bs < 0) {
      for (At = t; At-- > 0; )
        fe[At] && fe[At].update(0, i);
      Bs = 1;
    } else
      for (At = 0; At < t; At++)
        fe[At] && fe[At].update(0, i);
    ue.isUpdating = !1;
  }
  rs = 0;
}, Fa = [bh, xh, Ol, kl, Zt + Vi, Zt + Ii, Zt + Ni, Zt + Li, "display", "flexShrink", "float", "zIndex", "gridColumnStart", "gridColumnEnd", "gridRowStart", "gridRowEnd", "gridArea", "justifySelf", "alignSelf", "placeSelf", "order"], Ws = Fa.concat([xr, Tr, "boxSizing", "max" + ui, "max" + Rl, "position", Zt, He, He + Ni, He + Ii, He + Vi, He + Li]), Ng = function(e, t, r) {
  Qr(r);
  var i = e._gsap;
  if (i.spacerIsNative)
    Qr(i.spacerState);
  else if (e._gsap.swappedIn) {
    var s = t.parentNode;
    s && (s.insertBefore(e, t), s.removeChild(t));
  }
  e._gsap.swappedIn = !1;
}, Ko = function(e, t, r, i) {
  if (!e._gsap.swappedIn) {
    for (var s = Fa.length, o = t.style, a = e.style, l; s--; )
      l = Fa[s], o[l] = r[l];
    o.position = r.position === "absolute" ? "absolute" : "relative", r.display === "inline" && (o.display = "inline-block"), a[Ol] = a[kl] = "auto", o.flexBasis = r.flexBasis || "auto", o.overflow = "visible", o.boxSizing = "border-box", o[xr] = ro(e, Ct) + Qe, o[Tr] = ro(e, et) + Qe, o[He] = a[Zt] = a[xh] = a[bh] = "0", Qr(i), a[xr] = a["max" + ui] = r[xr], a[Tr] = a["max" + Rl] = r[Tr], a[He] = r[He], e.parentNode !== t && (e.parentNode.insertBefore(t, e), t.appendChild(e)), e._gsap.swappedIn = !0;
  }
}, Vg = /([A-Z])/g, Qr = function(e) {
  if (e) {
    var t = e.t.style, r = e.length, i = 0, s, o;
    for ((e.t._gsap || W.core.getCache(e.t)).uncache = 1; i < r; i += 2)
      o = e[i + 1], s = e[i], o ? t[s] = o : t[s] && t.removeProperty(s.replace(Vg, "-$1").toLowerCase());
  }
}, Cs = function(e) {
  for (var t = Ws.length, r = e.style, i = [], s = 0; s < t; s++)
    i.push(Ws[s], r[Ws[s]]);
  return i.t = e, i;
}, zg = function(e, t, r) {
  for (var i = [], s = e.length, o = r ? 8 : 0, a; o < s; o += 2)
    a = e[o], i.push(a, a in t ? t[a] : e[o + 1]);
  return i.t = e.t, i;
}, Ys = {
  left: 0,
  top: 0
}, Ku = function(e, t, r, i, s, o, a, l, u, c, h, d, f, g) {
  vt(e) && (e = e(l)), Bt(e) && e.substr(0, 3) === "max" && (e = d + (e.charAt(4) === "=" ? Vs("0" + e.substr(3), r) : 0));
  var p = f ? f.time() : 0, m, x, T;
  if (f && f.seek(0), isNaN(e) || (e = +e), Ci(e))
    f && (e = W.utils.mapRange(f.scrollTrigger.start, f.scrollTrigger.end, 0, d, e)), a && zs(a, r, i, !0);
  else {
    vt(t) && (t = t(l));
    var w = (e || "0").split(" "), v, b, D, _;
    T = Pt(t, l) || we, v = Dn(T) || {}, (!v || !v.left && !v.top) && Jt(T).display === "none" && (_ = T.style.display, T.style.display = "block", v = Dn(T), _ ? T.style.display = _ : T.style.removeProperty("display")), b = Vs(w[0], v[i.d]), D = Vs(w[1] || "0", r), e = v[i.p] - u[i.p] - c + b + s - D, a && zs(a, D, i, r - D < 20 || a._isStart && D > 20), r -= r - D;
  }
  if (g && (l[g] = e || -1e-3, e < 0 && (e = 0)), o) {
    var M = e + r, A = o._isStart;
    m = "scroll" + i.d2, zs(o, M, i, A && M > 20 || !A && (h ? Math.max(we[m], Yt[m]) : o.parentNode[m]) <= M + 1), h && (u = Dn(a), h && (o.style[i.op.p] = u[i.op.p] - i.op.m - o._offset + Qe));
  }
  return f && T && (m = Dn(T), f.seek(d), x = Dn(T), f._caScrollDist = m[i.p] - x[i.p], e = e / f._caScrollDist * d), f && f.seek(p), f ? e : Math.round(e);
}, Bg = /(webkit|moz|length|cssText|inset)/i, Gu = function(e, t, r, i) {
  if (e.parentNode !== t) {
    var s = e.style, o, a;
    if (t === we) {
      e._stOrig = s.cssText, a = Jt(e);
      for (o in a)
        !+o && !Bg.test(o) && a[o] && typeof s[o] == "string" && o !== "0" && (s[o] = a[o]);
      s.top = r, s.left = i;
    } else
      s.cssText = e._stOrig;
    W.core.getCache(e).uncache = 1, t.appendChild(e);
  }
}, Dh = function(e, t, r) {
  var i = t, s = i;
  return function(o) {
    var a = Math.round(e());
    return a !== i && a !== s && Math.abs(a - i) > 3 && Math.abs(a - s) > 3 && (o = a, r && r()), s = i, i = Math.round(o), i;
  };
}, Ds = function(e, t, r) {
  var i = {};
  i[t.p] = "+=" + r, W.set(e, i);
}, Hu = function(e, t) {
  var r = Qn(e, t), i = "_scroll" + t.p2, s = function o(a, l, u, c, h) {
    var d = o.tween, f = l.onComplete, g = {};
    u = u || r();
    var p = Dh(r, u, function() {
      d.kill(), o.tween = 0;
    });
    return h = c && h || 0, c = c || a - u, d && d.kill(), l[i] = a, l.inherit = !1, l.modifiers = g, g[i] = function() {
      return p(u + c * d.ratio + h * d.ratio * d.ratio);
    }, l.onUpdate = function() {
      de.cache++, o.tween && On();
    }, l.onComplete = function() {
      o.tween = 0, f && f.call(d);
    }, d = o.tween = W.to(e, l), d;
  };
  return e[i] = r, r.wheelHandler = function() {
    return s.tween && s.tween.kill() && (s.tween = 0);
  }, st(e, "wheel", r.wheelHandler), ue.isTouch && st(e, "touchmove", r.wheelHandler), s;
}, ue = /* @__PURE__ */ (function() {
  function n(t, r) {
    zr || n.register(W) || console.warn("Please gsap.registerPlugin(ScrollTrigger)"), Ea(this), this.init(t, r);
  }
  var e = n.prototype;
  return e.init = function(r, i) {
    if (this.progress = this.start = 0, this.vars && this.kill(!0, !0), !Ai) {
      this.update = this.refresh = this.kill = gn;
      return;
    }
    r = Yu(Bt(r) || Ci(r) || r.nodeType ? {
      trigger: r
    } : r, As);
    var s = r, o = s.onUpdate, a = s.toggleClass, l = s.id, u = s.onToggle, c = s.onRefresh, h = s.scrub, d = s.trigger, f = s.pin, g = s.pinSpacing, p = s.invalidateOnRefresh, m = s.anticipatePin, x = s.onScrubComplete, T = s.onSnapComplete, w = s.once, v = s.snap, b = s.pinReparent, D = s.pinSpacer, _ = s.containerAnimation, M = s.fastScrollEnd, A = s.preventOverlaps, S = r.horizontal || r.containerAnimation && r.horizontal !== !1 ? Ct : et, R = !h && h !== 0, P = Pt(r.scroller || he), V = W.core.getCache(P), z = Cr(P), K = ("pinType" in r ? r.pinType : Kn(P, "pinType") || z && "fixed") === "fixed", X = [r.onEnter, r.onLeave, r.onEnterBack, r.onLeaveBack], F = R && r.toggleActions.split(" "), Z = "markers" in r ? r.markers : As.markers, te = z ? 0 : parseFloat(Jt(P)["border" + S.p2 + ui]) || 0, y = this, G = r.onRefreshInit && function() {
      return r.onRefreshInit(y);
    }, Se = Eg(P, z, S), be = kg(P, z), ne = 0, $ = 0, E = 0, k = Qn(P, S), I, O, pe, B, ce, U, H, q, oe, C, ye, Re, Oe, ae, ke, Ae, Te, le, at, De, We, lt, Ht, J, L, ve, ge, Fe, Ge, Xe, Ze, ee, Dt, xt, rn, sn, rr, kr, Sn;
    if (y._startClamp = y._endClamp = !1, y._dir = S, m *= 45, y.scroller = P, y.scroll = _ ? _.time.bind(_) : k, B = k(), Gn && k.rec == null && (k.rec = B), y.vars = r, i = i || r.animation, "refreshPriority" in r && (hh = 1, r.refreshPriority === -9999 && (zi = y)), V.tweenScroll = V.tweenScroll || {
      top: Hu(P, et),
      left: Hu(P, Ct)
    }, y.tweenTo = I = V.tweenScroll[S.p], y.scrubDuration = function(N) {
      Dt = Ci(N) && N, Dt ? ee ? ee.duration(N) : ee = W.to(i, {
        ease: "expo",
        totalProgress: "+=0",
        inherit: !1,
        duration: Dt,
        paused: !0,
        onComplete: function() {
          return x && x(y);
        }
      }) : (ee && ee.progress(1).kill(), ee = 0);
    }, i && (i.vars.lazy = !1, i._initted && !y.isReverted || i.vars.immediateRender !== !1 && r.immediateRender !== !1 && i.duration() && i.render(0, !0, !0), y.animation = i.pause(), i.scrollTrigger = y, y.scrubDuration(h), Xe = 0, l || (l = i.vars.id)), v && ((!ur(v) || v.push) && (v = {
      snapTo: v
    }), "scrollBehavior" in we.style && W.set(z ? [we, Yt] : P, {
      scrollBehavior: "auto"
    }), de.forEach(function(N) {
      return vt(N) && N.target === (z ? Me.scrollingElement || Yt : P) && (N.smooth = !1);
    }), pe = vt(v.snapTo) ? v.snapTo : v.snapTo === "labels" ? Rg(i) : v.snapTo === "labelsDirectional" ? Fg(i) : v.directional !== !1 ? function(N, re) {
      return Fl(v.snapTo)(N, _t() - $ < 500 ? 0 : re.direction);
    } : W.utils.snap(v.snapTo), xt = v.duration || {
      min: 0.1,
      max: 2
    }, xt = ur(xt) ? Fi(xt.min, xt.max) : Fi(xt, xt), rn = W.delayedCall(v.delay || Dt / 2 || 0.1, function() {
      var N = k(), re = _t() - $ < 500, j = I.tween;
      if ((re || Math.abs(y.getVelocity()) < 10) && !j && !So && ne !== N) {
        var ie = (N - U) / ae, rt = i && !R ? i.totalProgress() : ie, me = re ? 0 : (rt - Ze) / (_t() - Si) * 1e3 || 0, Ue = W.utils.clamp(-ie, 1 - ie, Fr(me / 2) * me / 0.185), dt = ie + (v.inertia === !1 ? 0 : Ue), Ye, Ie, Pe = v, on = Pe.onStart, Ne = Pe.onInterrupt, Vt = Pe.onComplete;
        if (Ye = pe(dt, y), Ci(Ye) || (Ye = dt), Ie = Math.max(0, Math.round(U + Ye * ae)), N <= H && N >= U && Ie !== N) {
          if (j && !j._initted && j.data <= Fr(Ie - N))
            return;
          v.inertia === !1 && (Ue = Ye - ie), I(Ie, {
            duration: xt(Fr(Math.max(Fr(dt - rt), Fr(Ye - rt)) * 0.185 / me / 0.05 || 0)),
            ease: v.ease || "power3",
            data: Fr(Ie - N),
            // record the distance so that if another snap tween occurs (conflict) we can prioritize the closest snap.
            onInterrupt: function() {
              return rn.restart(!0) && Ne && Rr(y, Ne);
            },
            onComplete: function() {
              y.update(), ne = k(), i && !R && (ee ? ee.resetTo("totalProgress", Ye, i._tTime / i._tDur) : i.progress(Ye)), Xe = Ze = i && !R ? i.totalProgress() : y.progress, T && T(y), Vt && Rr(y, Vt);
            }
          }, N, Ue * ae, Ie - N - Ue * ae), on && Rr(y, on, I.tween);
        }
      } else y.isActive && ne !== N && rn.restart(!0);
    }).pause()), l && (Oa[l] = y), d = y.trigger = Pt(d || f !== !0 && f), Sn = d && d._gsap && d._gsap.stRevert, Sn && (Sn = Sn(y)), f = f === !0 ? d : Pt(f), Bt(a) && (a = {
      targets: d,
      className: a
    }), f && (g === !1 || g === Zt || (g = !g && f.parentNode && f.parentNode.style && Jt(f.parentNode).display === "flex" ? !1 : He), y.pin = f, O = W.core.getCache(f), O.spacer ? ke = O.pinState : (D && (D = Pt(D), D && !D.nodeType && (D = D.current || D.nativeElement), O.spacerIsNative = !!D, D && (O.spacerState = Cs(D))), O.spacer = le = D || Me.createElement("div"), le.classList.add("pin-spacer"), l && le.classList.add("pin-spacer-" + l), O.pinState = ke = Cs(f)), r.force3D !== !1 && W.set(f, {
      force3D: !0
    }), y.spacer = le = O.spacer, Ge = Jt(f), J = Ge[g + S.os2], De = W.getProperty(f), We = W.quickSetter(f, S.a, Qe), Ko(f, le, Ge), Te = Cs(f)), Z) {
      Re = ur(Z) ? Yu(Z, $u) : $u, C = Ms("scroller-start", l, P, S, Re, 0), ye = Ms("scroller-end", l, P, S, Re, 0, C), at = C["offset" + S.op.d2];
      var di = Pt(Kn(P, "content") || P);
      q = this.markerStart = Ms("start", l, di, S, Re, at, 0, _), oe = this.markerEnd = Ms("end", l, di, S, Re, at, 0, _), _ && (kr = W.quickSetter([q, oe], S.a, Qe)), !K && !(vn.length && Kn(P, "fixedMarkers") === !0) && (Og(z ? we : P), W.set([C, ye], {
        force3D: !0
      }), ve = W.quickSetter(C, S.a, Qe), Fe = W.quickSetter(ye, S.a, Qe));
    }
    if (_) {
      var se = _.vars.onUpdate, Q = _.vars.onUpdateParams;
      _.eventCallback("onUpdate", function() {
        y.update(0, 0, 1), se && se.apply(_, Q || []);
      });
    }
    if (y.previous = function() {
      return fe[fe.indexOf(y) - 1];
    }, y.next = function() {
      return fe[fe.indexOf(y) + 1];
    }, y.revert = function(N, re) {
      if (!re)
        return y.kill(!0);
      var j = N !== !1 || !y.enabled, ie = mt;
      j !== y.isReverted && (j && (sn = Math.max(k(), y.scroll.rec || 0), E = y.progress, rr = i && i.progress()), q && [q, oe, C, ye].forEach(function(rt) {
        return rt.style.display = j ? "none" : "block";
      }), j && (mt = y, y.update(j)), f && (!b || !y.isActive) && (j ? Ng(f, le, ke) : Ko(f, le, Jt(f), L)), j || y.update(j), mt = ie, y.isReverted = j);
    }, y.refresh = function(N, re, j, ie) {
      if (!((mt || !y.enabled) && !re)) {
        if (f && N && tn) {
          st(n, "scrollEnd", wh);
          return;
        }
        !Mt && G && G(y), mt = y, I.tween && !j && (I.tween.kill(), I.tween = 0), ee && ee.pause(), p && i && (i.revert({
          kill: !1
        }).invalidate(), i.getChildren ? i.getChildren(!0, !0, !1).forEach(function(Vn) {
          return Vn.vars.immediateRender && Vn.render(0, !0, !0);
        }) : i.vars.immediateRender && i.render(0, !0, !0)), y.isReverted || y.revert(!0, !0), y._subPinOffset = !1;
        var rt = Se(), me = be(), Ue = _ ? _.duration() : yn(P, S), dt = ae <= 0.01 || !ae, Ye = 0, Ie = ie || 0, Pe = ur(j) ? j.end : r.end, on = r.endTrigger || d, Ne = ur(j) ? j.start : r.start || (r.start === 0 || !d ? 0 : f ? "0 0" : "0 100%"), Vt = y.pinnedContainer = r.pinnedContainer && Pt(r.pinnedContainer, y), cn = d && Math.max(0, fe.indexOf(y)) || 0, ut = cn, ct, pt, ir, gs, gt, Je, fn, Fo, mu, pi, hn, gi, ms;
        for (Z && ur(j) && (gi = W.getProperty(C, S.p), ms = W.getProperty(ye, S.p)); ut-- > 0; )
          Je = fe[ut], Je.end || Je.refresh(0, 1) || (mt = y), fn = Je.pin, fn && (fn === d || fn === f || fn === Vt) && !Je.isReverted && (pi || (pi = []), pi.unshift(Je), Je.revert(!0, !0)), Je !== fe[ut] && (cn--, ut--);
        for (vt(Ne) && (Ne = Ne(y)), Ne = Vu(Ne, "start", y), U = Ku(Ne, d, rt, S, k(), q, C, y, me, te, K, Ue, _, y._startClamp && "_startClamp") || (f ? -1e-3 : 0), vt(Pe) && (Pe = Pe(y)), Bt(Pe) && !Pe.indexOf("+=") && (~Pe.indexOf(" ") ? Pe = (Bt(Ne) ? Ne.split(" ")[0] : "") + Pe : (Ye = Vs(Pe.substr(2), rt), Pe = Bt(Ne) ? Ne : (_ ? W.utils.mapRange(0, _.duration(), _.scrollTrigger.start, _.scrollTrigger.end, U) : U) + Ye, on = d)), Pe = Vu(Pe, "end", y), H = Math.max(U, Ku(Pe || (on ? "100% 0" : Ue), on, rt, S, k() + Ye, oe, ye, y, me, te, K, Ue, _, y._endClamp && "_endClamp")) || -1e-3, Ye = 0, ut = cn; ut--; )
          Je = fe[ut] || {}, fn = Je.pin, fn && Je.start - Je._pinPush <= U && !_ && Je.end > 0 && (ct = Je.end - (y._startClamp ? Math.max(0, Je.start) : Je.start), (fn === d && Je.start - Je._pinPush < U || fn === Vt) && isNaN(Ne) && (Ye += ct * (1 - Je.progress)), fn === f && (Ie += ct));
        if (U += Ye, H += Ye, y._startClamp && (y._startClamp += Ye), y._endClamp && !Mt && (y._endClamp = H || -1e-3, H = Math.min(H, yn(P, S))), ae = H - U || (U -= 0.01) && 1e-3, dt && (E = W.utils.clamp(0, 1, W.utils.normalize(U, H, sn))), y._pinPush = Ie, q && Ye && (ct = {}, ct[S.a] = "+=" + Ye, Vt && (ct[S.p] = "-=" + k()), W.set([q, oe], ct)), f && !(ka && y.end >= yn(P, S)))
          ct = Jt(f), gs = S === et, ir = k(), lt = parseFloat(De(S.a)) + Ie, !Ue && H > 1 && (hn = (z ? Me.scrollingElement || Yt : P).style, hn = {
            style: hn,
            value: hn["overflow" + S.a.toUpperCase()]
          }, z && Jt(we)["overflow" + S.a.toUpperCase()] !== "scroll" && (hn.style["overflow" + S.a.toUpperCase()] = "scroll")), Ko(f, le, ct), Te = Cs(f), pt = Dn(f, !0), Fo = K && Qn(P, gs ? Ct : et)(), g ? (L = [g + S.os2, ae + Ie + Qe], L.t = le, ut = g === He ? ro(f, S) + ae + Ie : 0, ut && (L.push(S.d, ut + Qe), le.style.flexBasis !== "auto" && (le.style.flexBasis = ut + Qe)), Qr(L), Vt && fe.forEach(function(Vn) {
            Vn.pin === Vt && Vn.vars.pinSpacing !== !1 && (Vn._subPinOffset = !0);
          }), K && k(sn)) : (ut = ro(f, S), ut && le.style.flexBasis !== "auto" && (le.style.flexBasis = ut + Qe)), K && (gt = {
            top: pt.top + (gs ? ir - U : Fo) + Qe,
            left: pt.left + (gs ? Fo : ir - U) + Qe,
            boxSizing: "border-box",
            position: "fixed"
          }, gt[xr] = gt["max" + ui] = Math.ceil(pt.width) + Qe, gt[Tr] = gt["max" + Rl] = Math.ceil(pt.height) + Qe, gt[Zt] = gt[Zt + Ni] = gt[Zt + Ii] = gt[Zt + Vi] = gt[Zt + Li] = "0", gt[He] = ct[He], gt[He + Ni] = ct[He + Ni], gt[He + Ii] = ct[He + Ii], gt[He + Vi] = ct[He + Vi], gt[He + Li] = ct[He + Li], Ae = zg(ke, gt, b), Mt && k(0)), i ? (mu = i._initted, $o(1), i.render(i.duration(), !0, !0), Ht = De(S.a) - lt + ae + Ie, ge = Math.abs(ae - Ht) > 1, K && ge && Ae.splice(Ae.length - 2, 2), i.render(0, !0, !0), mu || i.invalidate(!0), i.parent || i.totalTime(i.totalTime()), $o(0)) : Ht = ae, hn && (hn.value ? hn.style["overflow" + S.a.toUpperCase()] = hn.value : hn.style.removeProperty("overflow-" + S.a));
        else if (d && k() && !_)
          for (pt = d.parentNode; pt && pt !== we; )
            pt._pinOffset && (U -= pt._pinOffset, H -= pt._pinOffset), pt = pt.parentNode;
        pi && pi.forEach(function(Vn) {
          return Vn.revert(!1, !0);
        }), y.start = U, y.end = H, B = ce = Mt ? sn : k(), !_ && !Mt && !Gn && (B < sn && k(sn), y.scroll.rec = 0), y.revert(!1, !0), $ = _t(), rn && (ne = -1, rn.restart(!0)), mt = 0, i && R && (i._initted || rr) && i.progress() !== rr && i.progress(rr || 0, !0).render(i.time(), !0, !0), (dt || E !== y.progress || _ || p || i && !i._initted) && (i && !R && (i._initted || E || i.vars.immediateRender !== !1) && i.totalProgress(_ && U < -1e-3 && !E ? W.utils.normalize(U, H, 0) : E, !0), y.progress = dt || (B - U) / ae === E ? 0 : E), f && g && (le._pinOffset = Math.round(y.progress * Ht)), ee && ee.invalidate(), isNaN(gi) || (gi -= W.getProperty(C, S.p), ms -= W.getProperty(ye, S.p), Ds(C, S, gi), Ds(q, S, gi - (ie || 0)), Ds(ye, S, ms), Ds(oe, S, ms - (ie || 0))), dt && !Mt && y.update(), c && !Mt && !Oe && (Oe = !0, c(y), Oe = !1);
      }
    }, y.getVelocity = function() {
      return (k() - ce) / (_t() - Si) * 1e3 || 0;
    }, y.endAnimation = function() {
      yi(y.callbackAnimation), i && (ee ? ee.progress(1) : i.paused() ? R || yi(i, y.direction < 0, 1) : yi(i, i.reversed()));
    }, y.labelToScroll = function(N) {
      return i && i.labels && (U || y.refresh() || U) + i.labels[N] / i.duration() * ae || 0;
    }, y.getTrailing = function(N) {
      var re = fe.indexOf(y), j = y.direction > 0 ? fe.slice(0, re).reverse() : fe.slice(re + 1);
      return (Bt(N) ? j.filter(function(ie) {
        return ie.vars.preventOverlaps === N;
      }) : j).filter(function(ie) {
        return y.direction > 0 ? ie.end <= U : ie.start >= H;
      });
    }, y.update = function(N, re, j) {
      if (!(_ && !j && !N)) {
        var ie = Mt === !0 ? sn : y.scroll(), rt = N ? 0 : (ie - U) / ae, me = rt < 0 ? 0 : rt > 1 ? 1 : rt || 0, Ue = y.progress, dt, Ye, Ie, Pe, on, Ne, Vt, cn;
        if (re && (ce = B, B = _ ? k() : ie, v && (Ze = Xe, Xe = i && !R ? i.totalProgress() : me)), m && f && !mt && !xs && tn && (!me && U < ie + (ie - ce) / (_t() - Si) * m ? me = 1e-4 : me === 1 && H > ie + (ie - ce) / (_t() - Si) * m && (me = 0.9999)), me !== Ue && y.enabled) {
          if (dt = y.isActive = !!me && me < 1, Ye = !!Ue && Ue < 1, Ne = dt !== Ye, on = Ne || !!me != !!Ue, y.direction = me > Ue ? 1 : -1, y.progress = me, on && !mt && (Ie = me && !Ue ? 0 : me === 1 ? 1 : Ue === 1 ? 2 : 3, R && (Pe = !Ne && F[Ie + 1] !== "none" && F[Ie + 1] || F[Ie], cn = i && (Pe === "complete" || Pe === "reset" || Pe in i))), A && (Ne || cn) && (cn || h || !i) && (vt(A) ? A(y) : y.getTrailing(A).forEach(function(ir) {
            return ir.endAnimation();
          })), R || (ee && !mt && !xs ? (ee._dp._time - ee._start !== ee._time && ee.render(ee._dp._time - ee._start), ee.resetTo ? ee.resetTo("totalProgress", me, i._tTime / i._tDur) : (ee.vars.totalProgress = me, ee.invalidate().restart())) : i && i.totalProgress(me, !!(mt && ($ || N)))), f) {
            if (N && g && (le.style[g + S.os2] = J), !K)
              We(Mi(lt + Ht * me));
            else if (on) {
              if (Vt = !N && me > Ue && H + 1 > ie && ie + 1 >= yn(P, S), b)
                if (!N && (dt || Vt)) {
                  var ut = Dn(f, !0), ct = ie - U;
                  Gu(f, we, ut.top + (S === et ? ct : 0) + Qe, ut.left + (S === et ? 0 : ct) + Qe);
                } else
                  Gu(f, le);
              Qr(dt || Vt ? Ae : Te), ge && me < 1 && dt || We(lt + (me === 1 && !Vt ? Ht : 0));
            }
          }
          v && !I.tween && !mt && !xs && rn.restart(!0), a && (Ne || w && me && (me < 1 || !Xo)) && ns(a.targets).forEach(function(ir) {
            return ir.classList[dt || w ? "add" : "remove"](a.className);
          }), o && !R && !N && o(y), on && !mt ? (R && (cn && (Pe === "complete" ? i.pause().totalProgress(1) : Pe === "reset" ? i.restart(!0).pause() : Pe === "restart" ? i.restart(!0) : i[Pe]()), o && o(y)), (Ne || !Xo) && (u && Ne && Rr(y, u), X[Ie] && Rr(y, X[Ie]), w && (me === 1 ? y.kill(!1, 1) : X[Ie] = 0), Ne || (Ie = me === 1 ? 1 : 3, X[Ie] && Rr(y, X[Ie]))), M && !dt && Math.abs(y.getVelocity()) > (Ci(M) ? M : 2500) && (yi(y.callbackAnimation), ee ? ee.progress(1) : yi(i, Pe === "reverse" ? 1 : !me, 1))) : R && o && !mt && o(y);
        }
        if (Fe) {
          var pt = _ ? ie / _.duration() * (_._caScrollDist || 0) : ie;
          ve(pt + (C._isFlipped ? 1 : 0)), Fe(pt);
        }
        kr && kr(-ie / _.duration() * (_._caScrollDist || 0));
      }
    }, y.enable = function(N, re) {
      y.enabled || (y.enabled = !0, st(P, "resize", Di), z || st(P, "scroll", Ir), G && st(n, "refreshInit", G), N !== !1 && (y.progress = E = 0, B = ce = ne = k()), re !== !1 && y.refresh());
    }, y.getTween = function(N) {
      return N && I ? I.tween : ee;
    }, y.setPositions = function(N, re, j, ie) {
      if (_) {
        var rt = _.scrollTrigger, me = _.duration(), Ue = rt.end - rt.start;
        N = rt.start + Ue * N / me, re = rt.start + Ue * re / me;
      }
      y.refresh(!1, !1, {
        start: zu(N, j && !!y._startClamp),
        end: zu(re, j && !!y._endClamp)
      }, ie), y.update();
    }, y.adjustPinSpacing = function(N) {
      if (L && N) {
        var re = L.indexOf(S.d) + 1;
        L[re] = parseFloat(L[re]) + N + Qe, L[1] = parseFloat(L[1]) + N + Qe, Qr(L);
      }
    }, y.disable = function(N, re) {
      if (N !== !1 && y.revert(!0, !0), y.enabled && (y.enabled = y.isActive = !1, re || ee && ee.pause(), sn = 0, O && (O.uncache = 1), G && it(n, "refreshInit", G), rn && (rn.pause(), I.tween && I.tween.kill() && (I.tween = 0)), !z)) {
        for (var j = fe.length; j--; )
          if (fe[j].scroller === P && fe[j] !== y)
            return;
        it(P, "resize", Di), z || it(P, "scroll", Ir);
      }
    }, y.kill = function(N, re) {
      y.disable(N, re), ee && !re && ee.kill(), l && delete Oa[l];
      var j = fe.indexOf(y);
      j >= 0 && fe.splice(j, 1), j === At && Bs > 0 && At--, j = 0, fe.forEach(function(ie) {
        return ie.scroller === y.scroller && (j = 1);
      }), j || Mt || Gn || (y.scroll.rec = 0), i && (i.scrollTrigger = null, N && i.revert({
        kill: !1
      }), re || i.kill()), q && [q, oe, C, ye].forEach(function(ie) {
        return ie.parentNode && ie.parentNode.removeChild(ie);
      }), zi === y && (zi = 0), f && (O && (O.uncache = 1), j = 0, fe.forEach(function(ie) {
        return ie.pin === f && j++;
      }), j || (O.spacer = 0)), r.onKill && r.onKill(y);
    }, fe.push(y), y.enable(!1, !1), Sn && Sn(y), i && i.add && !ae) {
      var xe = y.update;
      y.update = function() {
        y.update = xe, de.cache++, U || H || y.refresh();
      }, W.delayedCall(0.01, y.update), ae = 0.01, U = H = 0;
    } else
      y.refresh();
    f && Lg();
  }, n.register = function(r) {
    return zr || (W = r || _h(), mh() && window.document && n.enable(), zr = Ai), zr;
  }, n.defaults = function(r) {
    if (r)
      for (var i in r)
        As[i] = r[i];
    return As;
  }, n.disable = function(r, i) {
    Ai = 0, fe.forEach(function(o) {
      return o[i ? "kill" : "disable"](r);
    }), it(he, "wheel", Ir), it(Me, "scroll", Ir), clearInterval(bs), it(Me, "touchcancel", gn), it(we, "touchstart", gn), ws(it, Me, "pointerdown,touchstart,mousedown", Bu), ws(it, Me, "pointerup,touchend,mouseup", Wu), no.kill(), Ts(it);
    for (var s = 0; s < de.length; s += 3)
      Ss(it, de[s], de[s + 1]), Ss(it, de[s], de[s + 2]);
  }, n.enable = function() {
    if (he = window, Me = document, Yt = Me.documentElement, we = Me.body, W) {
      if (ns = W.utils.toArray, Fi = W.utils.clamp, Ea = W.core.context || gn, $o = W.core.suppressOverwrites || gn, Pl = he.history.scrollRestoration || "auto", Ra = he.pageYOffset || 0, W.core.globals("ScrollTrigger", n), we) {
        Ai = 1, Jr = document.createElement("div"), Jr.style.height = "100vh", Jr.style.position = "absolute", Ch(), Pg(), Ke.register(W), n.isTouch = Ke.isTouch, zn = Ke.isTouch && /(iPad|iPhone|iPod|Mac)/g.test(navigator.userAgent), Pa = Ke.isTouch === 1, st(he, "wheel", Ir), Dl = [he, Me, Yt, we], W.matchMedia ? (n.matchMedia = function(c) {
          var h = W.matchMedia(), d;
          for (d in c)
            h.add(d, c[d]);
          return h;
        }, W.addEventListener("matchMediaInit", function() {
          Ah(), Il();
        }), W.addEventListener("matchMediaRevert", function() {
          return Sh();
        }), W.addEventListener("matchMedia", function() {
          dr(0, 1), Pr("matchMedia");
        }), W.matchMedia().add("(orientation: portrait)", function() {
          return qo(), qo;
        })) : console.warn("Requires GSAP 3.11.0 or later"), qo(), st(Me, "scroll", Ir);
        var r = we.hasAttribute("style"), i = we.style, s = i.borderTopStyle, o = W.core.Animation.prototype, a, l;
        for (o.revert || Object.defineProperty(o, "revert", {
          value: function() {
            return this.time(-0.01, !0);
          }
        }), i.borderTopStyle = "solid", a = Dn(we), et.m = Math.round(a.top + et.sc()) || 0, Ct.m = Math.round(a.left + Ct.sc()) || 0, s ? i.borderTopStyle = s : i.removeProperty("border-top-style"), r || (we.setAttribute("style", ""), we.removeAttribute("style")), bs = setInterval(Xu, 250), W.delayedCall(0.5, function() {
          return xs = 0;
        }), st(Me, "touchcancel", gn), st(we, "touchstart", gn), ws(st, Me, "pointerdown,touchstart,mousedown", Bu), ws(st, Me, "pointerup,touchend,mouseup", Wu), Da = W.utils.checkPrefix("transform"), Ws.push(Da), zr = _t(), no = W.delayedCall(0.2, dr).pause(), Br = [Me, "visibilitychange", function() {
          var c = he.innerWidth, h = he.innerHeight;
          Me.hidden ? (Lu = c, Nu = h) : (Lu !== c || Nu !== h) && Di();
        }, Me, "DOMContentLoaded", dr, he, "load", dr, he, "resize", Di], Ts(st), fe.forEach(function(c) {
          return c.enable(0, 1);
        }), l = 0; l < de.length; l += 3)
          Ss(it, de[l], de[l + 1]), Ss(it, de[l], de[l + 2]);
      } else if (Me) {
        var u = function c() {
          n.enable(), Me.removeEventListener("DOMContentLoaded", c);
        };
        Me.addEventListener("DOMContentLoaded", u);
      }
    }
  }, n.config = function(r) {
    "limitCallbacks" in r && (Xo = !!r.limitCallbacks);
    var i = r.syncInterval;
    i && clearInterval(bs) || (bs = i) && setInterval(Xu, i), "ignoreMobileResize" in r && (Pa = n.isTouch === 1 && r.ignoreMobileResize), "autoRefreshEvents" in r && (Ts(it) || Ts(st, r.autoRefreshEvents || "none"), dh = (r.autoRefreshEvents + "").indexOf("resize") === -1);
  }, n.scrollerProxy = function(r, i) {
    var s = Pt(r), o = de.indexOf(s), a = Cr(s);
    ~o && de.splice(o, a ? 6 : 2), i && (a ? vn.unshift(he, i, we, i, Yt, i) : vn.unshift(s, i));
  }, n.clearMatchMedia = function(r) {
    fe.forEach(function(i) {
      return i._ctx && i._ctx.query === r && i._ctx.kill(!0, !0);
    });
  }, n.isInViewport = function(r, i, s) {
    var o = (Bt(r) ? Pt(r) : r).getBoundingClientRect(), a = o[s ? xr : Tr] * i || 0;
    return s ? o.right - a > 0 && o.left + a < he.innerWidth : o.bottom - a > 0 && o.top + a < he.innerHeight;
  }, n.positionInViewport = function(r, i, s) {
    Bt(r) && (r = Pt(r));
    var o = r.getBoundingClientRect(), a = o[s ? xr : Tr], l = i == null ? a / 2 : i in io ? io[i] * a : ~i.indexOf("%") ? parseFloat(i) * a / 100 : parseFloat(i) || 0;
    return s ? (o.left + l) / he.innerWidth : (o.top + l) / he.innerHeight;
  }, n.killAll = function(r) {
    if (fe.slice(0).forEach(function(s) {
      return s.vars.id !== "ScrollSmoother" && s.kill();
    }), r !== !0) {
      var i = Dr.killAll || [];
      Dr = {}, i.forEach(function(s) {
        return s();
      });
    }
  }, n;
})();
ue.version = "3.15.1";
ue.saveStyles = function(n) {
  return n ? ns(n).forEach(function(e) {
    if (e && e.style) {
      var t = zt.indexOf(e);
      t >= 0 && zt.splice(t, 5), zt.push(e, e.style.cssText, e.getBBox && e.getAttribute("transform"), W.core.getCache(e), Ea());
    }
  }) : zt;
};
ue.revert = function(n, e) {
  return Il(!n, e);
};
ue.create = function(n, e) {
  return new ue(n, e);
};
ue.refresh = function(n) {
  return n ? Di(!0) : (zr || ue.register()) && dr(!0);
};
ue.update = function(n) {
  return ++de.cache && On(n === !0 ? 2 : 0);
};
ue.clearScrollMemory = Mh;
ue.maxScroll = function(n, e) {
  return yn(n, e ? Ct : et);
};
ue.getScrollFunc = function(n, e) {
  return Qn(Pt(n), e ? Ct : et);
};
ue.getById = function(n) {
  return Oa[n];
};
ue.getAll = function() {
  return fe.filter(function(n) {
    return n.vars.id !== "ScrollSmoother";
  });
};
ue.isScrolling = function() {
  return !!tn;
};
ue.snapDirectional = Fl;
ue.addEventListener = function(n, e) {
  var t = Dr[n] || (Dr[n] = []);
  ~t.indexOf(e) || t.push(e);
};
ue.removeEventListener = function(n, e) {
  var t = Dr[n], r = t && t.indexOf(e);
  r >= 0 && t.splice(r, 1);
};
ue.batch = function(n, e) {
  var t = [], r = {}, i = e.interval || 0.016, s = e.batchMax || 1e9, o = function(u, c) {
    var h = [], d = [], f = W.delayedCall(i, function() {
      c(h, d), h = [], d = [];
    }).pause();
    return function(g) {
      h.length || f.restart(!0), h.push(g.trigger), d.push(g), s <= h.length && f.progress(1);
    };
  }, a;
  for (a in e)
    r[a] = a.substr(0, 2) === "on" && vt(e[a]) && a !== "onRefreshInit" ? o(a, e[a]) : e[a];
  return vt(s) && (s = s(), st(ue, "refresh", function() {
    return s = e.batchMax();
  })), ns(n).forEach(function(l) {
    var u = {};
    for (a in r)
      u[a] = r[a];
    u.trigger = l, t.push(ue.create(u));
  }), t;
};
var ju = function(e, t, r, i) {
  return t > i ? e(i) : t < 0 && e(0), r > i ? (i - t) / (r - t) : r < 0 ? t / (t - r) : 1;
}, Go = function n(e, t) {
  t === !0 ? e.style.removeProperty("touch-action") : e.style.touchAction = t === !0 ? "auto" : t ? "pan-" + t + (Ke.isTouch ? " pinch-zoom" : "") : "none", e === Yt && n(we, t);
}, Ps = {
  auto: 1,
  scroll: 1
}, Wg = function(e) {
  var t = e.event, r = e.target, i = e.axis, s = (t.changedTouches ? t.changedTouches[0] : t).target, o = s._gsap || W.core.getCache(s), a = _t(), l;
  if (!o._isScrollT || a - o._isScrollT > 2e3) {
    for (; s && s !== we && (s.scrollHeight <= s.clientHeight && s.scrollWidth <= s.clientWidth || !(Ps[(l = Jt(s)).overflowY] || Ps[l.overflowX])); )
      s = s.parentNode;
    o._isScroll = s && s !== r && !Cr(s) && (Ps[(l = Jt(s)).overflowY] || Ps[l.overflowX]), o._isScrollT = a;
  }
  (o._isScroll || i === "x") && (t.stopPropagation(), t._gsapAllow = !0);
}, Ph = function(e, t, r, i) {
  return Ke.create({
    target: e,
    capture: !0,
    debounce: !1,
    lockAxis: !0,
    type: t,
    onWheel: i = i && Wg,
    onPress: i,
    onDrag: i,
    onScroll: i,
    onEnable: function() {
      return r && st(Me, Ke.eventTypes[0], Ju, !1, !0);
    },
    onDisable: function() {
      return it(Me, Ke.eventTypes[0], Ju, !0);
    }
  });
}, Yg = /(input|label|select|textarea)/i, Zu, Ju = function(e) {
  var t = Yg.test(e.target.tagName);
  (t || Zu) && (e._gsapAllow = !0, Zu = t);
}, $g = function(e) {
  ur(e) || (e = {}), e.preventDefault = e.isNormalizer = e.allowClicks = !0, e.type || (e.type = "wheel,touch"), e.debounce = !!e.debounce, e.id = e.id || "normalizer";
  var t = e, r = t.normalizeScrollX, i = t.momentum, s = t.allowNestedScroll, o = t.onRelease, a, l, u = Pt(e.target) || Yt, c = W.core.globals().ScrollSmoother, h = c && c.get(), d = zn && (e.content && Pt(e.content) || h && e.content !== !1 && !h.smooth() && h.content()), f = Qn(u, et), g = Qn(u, Ct), p = 1, m = (Ke.isTouch && he.visualViewport ? he.visualViewport.scale * he.visualViewport.width : he.outerWidth) / he.innerWidth, x = 0, T = vt(i) ? function() {
    return i(a);
  } : function() {
    return i || 2.8;
  }, w, v, b = Ph(u, e.type, !0, s), D = function() {
    return v = !1;
  }, _ = gn, M = gn, A = function() {
    l = yn(u, et), M = Fi(zn ? 1 : 0, l), r && (_ = Fi(0, yn(u, Ct))), w = wr;
  }, S = function() {
    d._gsap.y = Mi(parseFloat(d._gsap.y) + f.offset) + "px", d.style.transform = "matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, " + parseFloat(d._gsap.y) + ", 0, 1)", f.offset = f.cacheID = 0;
  }, R = function() {
    if (v) {
      requestAnimationFrame(D);
      var Z = Mi(a.deltaY / 2), te = M(f.v - Z);
      if (d && te !== f.v + f.offset) {
        f.offset = te - f.v;
        var y = Mi((parseFloat(d && d._gsap.y) || 0) - f.offset);
        d.style.transform = "matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, " + y + ", 0, 1)", d._gsap.y = y + "px", f.cacheID = de.cache, On();
      }
      return !0;
    }
    f.offset && S(), v = !0;
  }, P, V, z, K, X = function() {
    A(), P.isActive() && P.vars.scrollY > l && (f() > l ? P.progress(1) && f(l) : P.resetTo("scrollY", l));
  };
  return d && W.set(d, {
    y: "+=0"
  }), e.ignoreCheck = function(F) {
    return zn && F.type === "touchmove" && R() || p > 1.05 && F.type !== "touchstart" || a.isGesturing || F.touches && F.touches.length > 1;
  }, e.onPress = function() {
    v = !1;
    var F = p;
    p = Mi((he.visualViewport && he.visualViewport.scale || 1) / m), P.pause(), F !== p && Go(u, p > 1.01 ? !0 : r ? !1 : "x"), V = g(), z = f(), A(), w = wr;
  }, e.onRelease = e.onGestureStart = function(F, Z) {
    if (f.offset && S(), !Z)
      K.restart(!0);
    else {
      de.cache++;
      var te = T(), y, G;
      r && (y = g(), G = y + te * 0.05 * -F.velocityX / 0.227, te *= ju(g, y, G, yn(u, Ct)), P.vars.scrollX = _(G)), y = f(), G = y + te * 0.05 * -F.velocityY / 0.227, te *= ju(f, y, G, yn(u, et)), P.vars.scrollY = M(G), P.invalidate().duration(te).play(0.01), (zn && P.vars.scrollY >= l || y >= l - 1) && W.to({}, {
        onUpdate: X,
        duration: te
      });
    }
    o && o(F);
  }, e.onWheel = function() {
    P._ts && P.pause(), _t() - x > 1e3 && (w = 0, x = _t());
  }, e.onChange = function(F, Z, te, y, G) {
    if (wr !== w && A(), Z && r && g(_(y[2] === Z ? V + (F.startX - F.x) : g() + Z - y[1])), te) {
      f.offset && S();
      var Se = G[2] === te, be = Se ? z + F.startY - F.y : f() + te - G[1], ne = M(be);
      Se && be !== ne && (z += ne - be), f(ne);
    }
    (te || Z) && On();
  }, e.onEnable = function() {
    Go(u, r ? !1 : "x"), ue.addEventListener("refresh", X), st(he, "resize", X), f.smooth && (f.target.style.scrollBehavior = "auto", f.smooth = g.smooth = !1), b.enable();
  }, e.onDisable = function() {
    Go(u, !0), it(he, "resize", X), ue.removeEventListener("refresh", X), b.kill();
  }, e.lockAxis = e.lockAxis !== !1, a = new Ke(e), a.iOS = zn, zn && !f() && f(1), zn && W.ticker.add(gn), K = a._dc, P = W.to(a, {
    ease: "power4",
    paused: !0,
    inherit: !1,
    scrollX: r ? "+=0.1" : "+=0",
    scrollY: "+=0.1",
    modifiers: {
      scrollY: Dh(f, f(), function() {
        return P.pause();
      })
    },
    onUpdate: On,
    onComplete: K.vars.onComplete
  }), a;
};
ue.sort = function(n) {
  if (vt(n))
    return fe.sort(n);
  var e = he.pageYOffset || 0;
  return ue.getAll().forEach(function(t) {
    return t._sortY = t.trigger ? e + t.trigger.getBoundingClientRect().top : t.start + he.innerHeight;
  }), fe.sort(n || function(t, r) {
    return (t.vars.refreshPriority || 0) * -1e6 + (t.vars.containerAnimation ? 1e6 : t._sortY) - ((r.vars.containerAnimation ? 1e6 : r._sortY) + (r.vars.refreshPriority || 0) * -1e6);
  });
};
ue.observe = function(n) {
  return new Ke(n);
};
ue.normalizeScroll = function(n) {
  if (typeof n > "u")
    return St;
  if (n === !0 && St)
    return St.enable();
  if (n === !1) {
    St && St.kill(), St = n;
    return;
  }
  var e = n instanceof Ke ? n : $g(n);
  return St && St.target === e.target && St.kill(), Cr(e.target) && (St = e), e;
};
ue.core = {
  // smaller file size way to leverage in ScrollSmoother and Observer
  _getVelocityProp: Ca,
  _inputObserver: Ph,
  _scrollers: de,
  _proxies: vn,
  bridge: {
    // when normalizeScroll sets the scroll position (ss = setScroll)
    ss: function() {
      tn || Pr("scrollStart"), tn = _t();
    },
    // a way to get the _refreshing value in Observer
    ref: function() {
      return mt;
    }
  }
};
_h() && W.registerPlugin(ue);
let vi, bi, Qu = typeof Symbol == "function" ? /* @__PURE__ */ Symbol() : "_split", Ia, Xg = () => Ia || Ll.register(window.gsap), ec = typeof Intl < "u" && "Segmenter" in Intl ? new Intl.Segmenter() : 0, is = (n) => n ? typeof n == "string" ? is(document.querySelectorAll(n)) : "length" in n ? Array.from(n).reduce((e, t) => (typeof t == "string" ? e.push(...is(t)) : e.push(t), e), []) : [n] : [], tc = (n) => is(n).filter((e) => e && e.nodeType === 1), $s = [], Ho = function() {
}, Ug = { add: (n) => n() }, qg = /\s+/g, nc = new RegExp("\\p{RI}\\p{RI}|\\p{Emoji}(\\p{EMod}|\\u{FE0F}\\u{20E3}?|[\\u{E0020}-\\u{E007E}]+\\u{E007F})?(\\u{200D}\\p{Emoji}(\\p{EMod}|\\u{FE0F}\\u{20E3}?|[\\u{E0020}-\\u{E007E}]+\\u{E007F})?)*|.", "gu"), so = { left: 0, top: 0, width: 0, height: 0 }, Kg = (n, e) => {
  for (; ++e < n.length && n[e] === so; )
    ;
  return n[e] || so;
}, rc = ({ element: n, html: e, ariaL: t, ariaH: r }) => {
  n.innerHTML = e, t ? n.setAttribute("aria-label", t) : n.removeAttribute("aria-label"), r ? n.setAttribute("aria-hidden", r) : n.removeAttribute("aria-hidden");
}, ic = (n, e) => {
  if (e) {
    let t = new Set(n.join("").match(e) || $s), r = n.length, i, s, o, a;
    if (t.size)
      for (; --r > -1; ) {
        s = n[r];
        for (o of t)
          if (o.startsWith(s) && o.length > s.length) {
            for (i = 0, a = s; o.startsWith(a += n[r + ++i]) && a.length < o.length; )
              ;
            if (i && a.length === o.length) {
              n[r] = o, n.splice(r + 1, i);
              break;
            }
          }
      }
  }
  return n;
}, sc = (n) => window.getComputedStyle(n).display === "inline" && (n.style.display = "inline-block"), Lr = (n, e, t) => e.insertBefore(typeof n == "string" ? document.createTextNode(n) : n, t), La = (n, e, t) => {
  let r = e[n + "sClass"] || "", { tag: i = "div", aria: s = "auto", propIndex: o = !1 } = e, a = n === "line" ? "block" : "inline-block", l = r.indexOf("++") > -1, u = (c) => {
    let h = document.createElement(i), d = t.length + 1;
    return r && (h.className = r + (l ? " " + r + d : "")), o && h.style.setProperty("--" + n, d + ""), s !== "none" && h.setAttribute("aria-hidden", "true"), i !== "span" && (h.style.position = "relative", h.style.display = a), h.textContent = c, t.push(h), h;
  };
  return l && (r = r.replace("++", "")), u.collection = t, u;
}, Gg = (n, e, t, r) => {
  let i = La("line", t, r), s = window.getComputedStyle(n).textAlign || "left";
  return (o, a) => {
    let l = i("");
    for (l.style.textAlign = s, n.insertBefore(l, e[o]); o < a; o++)
      l.appendChild(e[o]);
    l.normalize();
  };
}, Eh = (n, e, t, r, i, s, o, a, l, u) => {
  var c;
  let h = Array.from(n.childNodes), d = 0, { wordDelimiter: f, reduceWhiteSpace: g = !0, prepareText: p } = e, m = n.getBoundingClientRect(), x = m, T = !g && window.getComputedStyle(n).whiteSpace.substring(0, 3) === "pre", w = s && u && window.getComputedStyle(n).direction === "rtl", v = 0, b = t.collection, D, _, M, A, S, R, P, V, z, K, X, F, Z, te, y, G, Se, be;
  for (typeof f == "object" ? (M = f.delimiter || f, _ = f.replaceWith || "") : _ = f === "" ? "" : f || " ", D = _ !== " "; d < h.length; d++)
    if (A = h[d], A.nodeType === 3) {
      for (y = A.textContent || "", g ? y = y.replace(qg, " ") : T && (y = y.replace(/\n/g, _ + `
`)), p && (y = p(y, n)), A.textContent = y, S = _ || M ? y.split(M || _) : y.match(a) || $s, Se = S[S.length - 1], V = D ? Se.slice(-1) === " " : !Se, Se || S.pop(), x = m, P = D ? S[0].charAt(0) === " " : !S[0], P && Lr(" ", n, A), S[0] || S.shift(), ic(S, l), s && u || (A.textContent = ""), z = 1; z <= S.length; z++)
        if (G = S[z - 1], !g && T && G.charAt(0) === `
` && ((c = A.previousSibling) == null || c.remove(), Lr(document.createElement("br"), n, A), G = G.slice(1)), !g && G === "")
          Lr(_, n, A);
        else if (G === " ")
          n.insertBefore(document.createTextNode(" "), A);
        else {
          if (D && G.charAt(0) === " " && Lr(" ", n, A), v && z === 1 && !P && b.indexOf(v.parentNode) > -1 ? (R = b[b.length - 1], R.appendChild(document.createTextNode(r ? "" : G))) : (R = t(r ? "" : G), Lr(R, n, A), v && z === 1 && !P && R.insertBefore(v, R.firstChild)), r) {
            if (X = ec ? ic([...ec.segment(G)].map((ne) => ne.segment), l) : G.match(a) || $s, l) {
              let ne = G.match(l);
              ne && ne.some(($) => X.indexOf($) < 0) && (X = G.match(a) || $s);
            }
            for (be = 0; be < X.length; be++)
              R.appendChild(X[be] === " " ? document.createTextNode(" ") : r(X[be]));
          }
          if (s && u) {
            if (y = A.textContent = y.substring(G.length + 1, y.length), K = R.getBoundingClientRect(), K.top > x.top && (w ? K.left >= x.left : K.left <= x.left)) {
              for (F = n.cloneNode(), Z = n.childNodes[0]; Z && Z !== R; )
                te = Z, Z = Z.nextSibling, F.appendChild(te);
              n.parentNode.insertBefore(F, n), i && sc(F);
            }
            x = K;
          }
          (z < S.length || V) && Lr(z >= S.length ? " " : D && G.slice(-1) === " " ? " " + _ : _, n, A);
        }
      n.removeChild(A), v = 0;
    } else A.nodeType === 1 && (o && o.indexOf(A) > -1 ? (b.indexOf(A.previousSibling) > -1 && b[b.length - 1].appendChild(A), v = A) : (Eh(A, e, t, r, i, s, o, a, l, !0), v = 0), i && sc(A));
};
const kh = class Oh {
  constructor(e, t) {
    this.isSplit = !1, Xg(), this.elements = tc(e), this.chars = [], this.words = [], this.lines = [], this.masks = [], this.vars = t, this.elements.forEach((s) => {
      var o;
      t.overwrite !== !1 && ((o = s[Qu]) == null || o._data.orig.filter(({ element: a }) => a === s).forEach(rc)), s[Qu] = this;
    }), this._split = () => this.isSplit && this.split(this.vars);
    let r = [], i = () => {
      let s = r.length, o;
      for (; s--; ) {
        o = r[s];
        let a = o.element.offsetWidth;
        if (a !== o.width) {
          o.width = a, this._split();
          return;
        }
      }
    };
    this._data = { orig: r, obs: typeof ResizeObserver < "u" && new ResizeObserver(() => {
      clearTimeout(this._data.t), this._data.t = setTimeout(i, 200);
    }) }, Ho(this), this.split(t);
  }
  split(e) {
    return (this._ctx || Ug).add(() => {
      this.isSplit && this.revert(), this.vars = e = e || this.vars || {};
      let { type: t = "chars,words,lines", aria: r = "auto", deepSlice: i = !0, smartWrap: s, onSplit: o, autoSplit: a = !1, specialChars: l, mask: u } = this.vars, c = t.indexOf("lines") > -1, h = t.indexOf("chars") > -1, d = t.indexOf("words") > -1, f = h && !d && !c, g = l && ("push" in l ? new RegExp("(?:" + l.join("|") + ")", "gu") : l), p = g ? new RegExp(g.source + "|" + nc.source, "gu") : nc, m = !!e.ignore && tc(e.ignore), { orig: x, animTime: T, obs: w } = this._data, v;
      (h || d || c) && (this.elements.forEach((b, D) => {
        x[D] = {
          element: b,
          html: b.innerHTML,
          ariaL: b.getAttribute("aria-label"),
          ariaH: b.getAttribute("aria-hidden")
        }, r === "auto" ? b.setAttribute("aria-label", (b.textContent || "").trim()) : r === "hidden" && b.setAttribute("aria-hidden", "true");
        let _ = [], M = [], A = [], S = h ? La("char", e, _) : null, R = La("word", e, M), P, V, z, K;
        if (Eh(b, e, R, S, f, i && (c || f), m, p, g, !1), c) {
          let X = is(b.childNodes), F = Gg(b, X, e, A), Z, te = [], y = 0, G = window.getComputedStyle(b).direction === "rtl", Se = X.map(($) => $.nodeType === 1 ? $.getBoundingClientRect() : so), be = so, ne;
          for (P = 0; P < X.length; P++)
            Z = X[P], Z.nodeType === 1 && (Z.nodeName === "BR" ? ((!P || X[P - 1].nodeName !== "BR") && (te.push(Z), F(y, P + 1)), y = P + 1, be = Kg(Se, P)) : (ne = Se[P], P && ne.top > be.top && (G ? ne.left + ne.width > be.left + 1 : ne.left < be.left + be.width - 1) && (F(y, P), y = P), be = ne));
          y < P && F(y, P), te.forEach(($) => {
            var E;
            return (E = $.parentNode) == null ? void 0 : E.removeChild($);
          });
        }
        if (!d) {
          for (P = 0; P < M.length; P++)
            if (V = M[P], h || !V.nextSibling || V.nextSibling.nodeType !== 3)
              if (s && !c) {
                for (z = document.createElement("span"), z.style.whiteSpace = "nowrap"; V.firstChild; )
                  z.appendChild(V.firstChild);
                V.replaceWith(z);
              } else
                V.replaceWith(...V.childNodes);
            else
              K = V.nextSibling, K && K.nodeType === 3 && (K.textContent = (V.textContent || "") + (K.textContent || ""), V.remove());
          M.length = 0, b.normalize();
        }
        this.lines.push(...A), this.words.push(...M), this.chars.push(..._);
      }), u && this[u] && this.masks.push(...this[u].map((b) => {
        let D = b.cloneNode();
        return b.replaceWith(D), D.appendChild(b), b.className && (D.className = b.className.trim().split(" ").map((_) => _ + "-mask").join(" ")), D.style.overflow = "clip", D.style.verticalAlign = "top", D;
      }))), this.isSplit = !0, bi && c && a && bi.addEventListener("loadingdone", this._split), (v = o && o(this)) && v.totalTime && (this._data.anim = T ? v.totalTime(T) : v), c && a && this.elements.forEach((b, D) => {
        x[D].width = b.offsetWidth, w && w.observe(b);
      });
    }), this;
  }
  kill() {
    let { obs: e, t } = this._data;
    e && e.disconnect(), clearTimeout(t), bi?.removeEventListener("loadingdone", this._split);
  }
  revert() {
    var e, t;
    if (this.isSplit) {
      let { orig: r, anim: i } = this._data;
      this.kill(), r.forEach(rc), this.chars.length = this.words.length = this.lines.length = r.length = this.masks.length = 0, this.isSplit = !1, i && (this._data.animTime = i.totalTime(), i.revert()), (t = (e = this.vars).onRevert) == null || t.call(e, this);
    }
    return this;
  }
  static create(e, t) {
    return new Oh(e, t);
  }
  static register(e) {
    vi = vi || e || window.gsap, vi && (is = vi.utils.toArray, Ho = vi.core.context || Ho), !Ia && window.innerWidth > 0 && (bi = document.fonts, Ia = !0);
  }
};
kh.version = "3.15.1";
let Ll = kh;
class Hg {
  constructor(e) {
    this.stop = () => {
      for (const r of this.animations)
        r.stop();
    };
    const t = /* @__PURE__ */ new Set();
    for (const r of e)
      r && t.add(r.grouped || r);
    this.animations = [...t];
  }
  get finished() {
    return Promise.all(this.animations.map((e) => e.finished));
  }
  /**
   * TODO: Filter out cancelled or stopped animations before returning
   */
  getAll(e) {
    return this.animations[0][e];
  }
  attachTimeline(e) {
    const t = this.animations.map((r) => r.attachTimeline(e));
    return () => {
      t.forEach((r, i) => {
        r && r(), this.animations[i].stop();
      });
    };
  }
  get time() {
    return this.getAll("time");
  }
  /**
   * Setters and methods name the property directly, rather than through
   * a shared helper, so each call site stays monomorphic. Sequences
   * call these on every animation, many times a second.
   */
  set time(e) {
    for (const t of this.animations)
      t.time = e;
  }
  get speed() {
    return this.getAll("speed");
  }
  set speed(e) {
    for (const t of this.animations)
      t.speed = e;
  }
  get state() {
    return this.getAll("state");
  }
  get startTime() {
    return this.getAll("startTime");
  }
  get duration() {
    return oc(this.animations, "duration");
  }
  get iterationDuration() {
    return oc(this.animations, "iterationDuration");
  }
  play() {
    for (const e of this.animations)
      e.play();
  }
  pause() {
    for (const e of this.animations)
      e.pause();
  }
  cancel() {
    for (const e of this.animations)
      e.cancel();
  }
  complete() {
    for (const e of this.animations)
      e.complete();
  }
}
function oc(n, e) {
  let t = 0;
  for (let r = 0; r < n.length; r++) {
    const i = n[r][e];
    i !== null && i > t && (t = i);
  }
  return t;
}
class ac extends Hg {
  then(e, t) {
    return this.finished.finally(e).then(() => {
    });
  }
}
function jg(n, e) {
  n.indexOf(e) === -1 && n.push(e);
}
function Ao(n, e) {
  const t = n.indexOf(e);
  t > -1 && n.splice(t, 1);
}
const fi = (n, e, t) => t > e ? e : t < n ? n : t, Ln = {}, Rh = (n) => /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?$/iu.test(n), Nl = (n) => typeof n == "object" && n !== null, Fh = (n) => /^0[^.\s]+$/u.test(n);
// @__NO_SIDE_EFFECTS__
function Zg(n) {
  let e;
  return () => (e === void 0 && (e = n()), e);
}
const Mo = /* @__NO_SIDE_EFFECTS__ */ (n) => n, Ih = (...n) => n.reduce((e, t) => (r) => t(e(r))), Vl = /* @__NO_SIDE_EFFECTS__ */ (n, e, t) => {
  const r = e - n;
  return r ? (t - n) / r : 1;
};
class lc {
  constructor() {
    this.subscriptions = [];
  }
  add(e) {
    return jg(this.subscriptions, e), () => this.remove(e);
  }
  remove(e) {
    Ao(this.subscriptions, e);
  }
  notify(e, t, r) {
    const i = this.subscriptions.length;
    if (i)
      if (i === 1)
        this.subscriptions[0](e, t, r);
      else
        for (let s = 0; s < i; s++) {
          const o = this.subscriptions[s];
          o && o(e, t, r);
        }
  }
  getSize() {
    return this.subscriptions.length;
  }
  clear() {
    this.subscriptions.length = 0;
  }
}
const un = /* @__NO_SIDE_EFFECTS__ */ (n) => n * 1e3, Rn = /* @__NO_SIDE_EFFECTS__ */ (n) => n / 1e3, Jg = /* @__NO_SIDE_EFFECTS__ */ (n, e) => e ? n * (1e3 / e) : 0, Qg = (n, e, t) => {
  const r = e - n;
  return ((t - n) % r + r) % r + n;
}, jo = (n, e, t) => n * (3 * (1 - n) * ((1 - n) * e + n * t) + n * n);
// @__NO_SIDE_EFFECTS__
function hs(n, e, t, r) {
  return n === e && t === r ? Mo : (i) => {
    let s = 0, o = 1, a = i;
    for (let l = 0; ; l++) {
      a >= s && a <= o || (a = (s + o) / 2);
      const u = jo(a, n, t) - i;
      if (u * u < 1e-28 || l === 40)
        break;
      u > 0 ? o = a : s = a, a -= u * 1e-7 / (jo(a + 1e-7, n, t) - i - u);
    }
    return jo(a, e, r);
  };
}
const Lh = /* @__NO_SIDE_EFFECTS__ */ (n) => (e) => e <= 0.5 ? n(2 * e) / 2 : (2 - n(2 * (1 - e))) / 2, zl = /* @__NO_SIDE_EFFECTS__ */ (n) => (e) => 1 - n(1 - e), Nh = /* @__PURE__ */ hs(0.33, 1.53, 0.69, 0.99), Bl = /* @__PURE__ */ zl(Nh), e0 = /* @__PURE__ */ Lh(Bl), t0 = (n) => n >= 1 ? 1 : (n *= 2) < 1 ? 0.5 * Bl(n) : 0.5 * (2 - Math.pow(2, -10 * (n - 1))), Wl = (n) => 1 - Math.sin(Math.acos(n)), n0 = /* @__PURE__ */ zl(Wl), r0 = /* @__PURE__ */ Lh(Wl), i0 = /* @__PURE__ */ hs(0.42, 0, 1, 1), s0 = /* @__PURE__ */ hs(0, 0, 0.58, 1), Yl = /* @__PURE__ */ hs(0.42, 0, 0.58, 1), Co = /* @__NO_SIDE_EFFECTS__ */ (n) => Array.isArray(n) && typeof n[0] != "number";
// @__NO_SIDE_EFFECTS__
function Vh(n, e) {
  return /* @__PURE__ */ Co(n) ? n[Qg(0, n.length, e)] : n;
}
const $l = /* @__NO_SIDE_EFFECTS__ */ (n) => Array.isArray(n) && typeof n[0] == "number", o0 = {
  linear: Mo,
  easeIn: i0,
  easeInOut: Yl,
  easeOut: s0,
  circIn: Wl,
  circInOut: r0,
  circOut: n0,
  backIn: Bl,
  backInOut: e0,
  backOut: Nh,
  anticipate: t0
}, a0 = (n) => typeof n == "string", ss = (n) => {
  if (/* @__PURE__ */ $l(n)) {
    const [e, t, r, i] = n;
    return /* @__PURE__ */ hs(e, t, r, i);
  } else if (a0(n))
    return o0[n];
  return n;
}, Tn = {
  delta: 0,
  timestamp: 0,
  isProcessing: !1
};
let Xs;
function l0() {
  Xs = void 0;
}
const nt = {
  now: () => (Xs === void 0 && nt.set(Tn.isProcessing || Ln.useManualTiming ? Tn.timestamp : performance.now()), Xs),
  set: (n) => {
    Xs = n, queueMicrotask(l0);
  }
}, Do = (n) => n.startsWith("--");
function oo(n, e, t) {
  Do(e) ? n.style.setProperty(e, t) : n.style[e] = t;
}
const u0 = (n, e, t) => n.animate(e, t), c0 = (n, e, t) => new Animation(new KeyframeEffect(n, e, t)), Na = 10;
function Po(n, { repeat: e, repeatType: t = "loop" }, r, i = 1) {
  let s, o, a = 0;
  for (let c = 0; c < n.length; c++) {
    const h = n[c];
    h !== null && (a++ || (s = h), o = h);
  }
  const u = i < 0 || e && t !== "loop" && e % 2 === 1 ? 0 : a - 1;
  return !u || r === void 0 ? u ? o : s : r;
}
const Eo = (n, e, t = 10) => {
  let r = "";
  const i = Math.max(Math.round(e / t), 2);
  for (let s = 0; s < i; s++)
    r += Math.round(n(s / (i - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${r.substring(0, r.length - 2)})`;
}, Xl = 2e4;
function Ul(n, e = 50, t = Xl, r) {
  let i = 0, s = n.next(i);
  for (; !s.done && i < t; )
    i += e, s = n.next(i);
  return i >= t ? 1 / 0 : i;
}
function ql(n, e = 100, t) {
  const { keyframes: r, velocity: i } = n, s = r && r[r.length - 1] - r[0], o = t({
    ...n,
    velocity: i && s ? i * e / s : i,
    keyframes: [0, e]
  }), a = Math.min(Ul(o), Xl);
  return {
    type: "keyframes",
    ease: (l) => o.next(a * l).value / e,
    duration: /* @__PURE__ */ Rn(a)
  };
}
const uc = 100, cc = 10, f0 = 1, h0 = 800, zh = 0.3, d0 = 0.3, p0 = 0.01, g0 = 2, m0 = 5e-3, _0 = 0.5, y0 = 0.01, v0 = 10, fc = 0.05, Bh = (n) => n < 0 ? 1 / Math.max(1 + n, fc) : Math.max(1 - n, fc);
function Wh(n, e) {
  if (!(n > 1))
    return 1;
  const t = Math.sqrt(n * n - 1), r = n - t, i = n + t, s = 2 * t * Math.exp(-e) * (1 + e);
  return Yh((o) => i * Math.exp(-r * o) - r * Math.exp(-i * o) - s, (o) => Math.exp(-i * o) - Math.exp(-r * o), e) / e;
}
function Va(n, e) {
  return n * Math.sqrt(1 - e * e);
}
const b0 = 12;
function Yh(n, e, t) {
  let r = t;
  for (let i = 1; i < b0; i++)
    r = r - n(r) / e(r);
  return r;
}
const Zo = 1e-3;
function x0({ duration: n = h0, bounce: e = zh }) {
  let t, r;
  const i = Bh(e);
  n = fi(y0, v0, /* @__PURE__ */ Rn(n)), i < 1 ? (t = (u) => {
    const c = u * i, h = c * n, d = Va(u, i), f = Math.exp(-h);
    return Zo - c / d * f;
  }, r = (u) => {
    const h = u * i * n, d = i * i * u * u * n, f = Math.exp(-h), g = Va(u * u, i);
    return (-t(u) + Zo > 0 ? -1 : 1) * -d * f / g;
  }) : (t = (u) => {
    const c = Math.exp(-u * n), h = u * n + 1;
    return -Zo + c * h;
  }, r = (u) => {
    const c = Math.exp(-u * n), h = -u * (n * n);
    return c * h;
  });
  const s = 5 / n, o = Yh(t, r, s), a = o * Wh(i, o * n), l = a * a;
  return {
    stiffness: l,
    damping: i * 2 * Math.sqrt(l),
    duration: /* @__PURE__ */ un(n)
  };
}
const za = (n, e) => (e ? n >= 0 : n > 0) && n < 1 / 0;
function Jo(n, e) {
  if (za(n, e))
    return n;
}
function T0(n) {
  const e = Jo(n.stiffness), t = Jo(n.damping, !0), r = Jo(n.mass), i = {
    ...n,
    stiffness: e ?? uc,
    damping: t ?? cc,
    mass: r ?? f0,
    isResolvedFromDuration: !1,
    // stiffness/damping/mass overrides duration/bounce
    isTimeDefined: (e ?? t ?? r) === void 0 && (n.duration !== void 0 || n.bounce !== void 0)
  };
  if (i.isTimeDefined) {
    if (n.visualDuration) {
      const s = Bh(n.bounce || 0), o = 2 * Math.PI / (n.visualDuration * 1.2) * Wh(s, 2 * Math.PI / 1.2);
      i.stiffness = o * o, i.damping = 2 * s * Math.sqrt(i.stiffness);
    } else
      Object.assign(i, x0(i)), i.isResolvedFromDuration = !0;
    (!za(i.stiffness) || !za(i.damping, !0)) && (i.stiffness = uc, i.damping = cc);
  }
  return i;
}
function hc(n = d0, e = zh) {
  const t = typeof n != "object" ? {
    visualDuration: n,
    keyframes: [0, 1],
    bounce: e
  } : n, r = t.keyframes[0], i = t.keyframes[t.keyframes.length - 1], s = { done: !1, value: r }, { stiffness: o, damping: a, mass: l, duration: u, isResolvedFromDuration: c, isTimeDefined: h } = T0(t), d = (_) => c ? 0 : -/* @__PURE__ */ Rn(_), f = a / (2 * Math.sqrt(o * l)), g = /* @__PURE__ */ Rn(Math.sqrt(o / l)), p = f * g, m = {
    target: i,
    delta: i - r,
    velocity: d(t.velocity) || 0,
    restSpeed: 0,
    restDelta: 0
  }, x = () => {
    const _ = Math.abs(m.delta) < 5;
    m.restSpeed = t.restSpeed || (_ ? p0 : g0), m.restDelta = t.restDelta || (_ ? m0 : _0);
  };
  x();
  let T, w, v;
  if (f < 1) {
    const _ = Va(g, f), M = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    v = () => {
      M.A = (m.velocity + p * m.delta) / _, M.sinC = p * M.A + m.delta * _, M.cosC = p * m.delta - M.A * _;
    };
    const A = (S) => {
      S !== M.t && (M.t = S, M.env = Math.exp(-p * S), M.sin = Math.sin(_ * S), M.cos = Math.cos(_ * S));
    };
    T = (S) => (A(S), m.target - M.env * (M.A * M.sin + m.delta * M.cos)), w = (S) => (A(S), M.env * (M.sinC * M.sin + M.cosC * M.cos));
  } else if (f === 1) {
    const _ = { C: 0 };
    v = () => {
      _.C = m.velocity + g * m.delta;
    }, T = (M) => m.target - Math.exp(-g * M) * (m.delta + _.C * M), w = (M) => Math.exp(-g * M) * (g * _.C * M - m.velocity);
  } else {
    const _ = g * Math.sqrt(f * f - 1), M = p - _, A = p + _, S = _ < 1 || h ? 1 / 0 : 300 / _, R = (V, z) => Math.exp(z > S ? (p - V) * S - p * z : -V * z), P = { S: 0, F: 0 };
    v = () => {
      const V = (m.velocity + p * m.delta) / _;
      P.S = (m.delta + V) / 2, P.F = (m.delta - V) / 2;
    }, T = (V) => m.target - P.S * R(M, V) - P.F * R(A, V), w = (V) => M * P.S * R(M, V) + A * P.F * R(A, V);
  }
  v();
  const b = c && u || null, D = {
    calculatedDuration: b,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (_, M) => {
      m.target = _[_.length - 1], m.delta = m.target - _[0], m.velocity = d(M), t.restSpeed && t.restDelta || x(), D.calculatedDuration = b, s.done = !1, v();
    },
    velocity: (_) => /* @__PURE__ */ un(w(_)),
    next: (_) => {
      const M = T(_);
      if (c)
        s.done = _ >= u;
      else {
        const A = /* @__PURE__ */ un(w(_));
        s.done = Math.abs(A) <= m.restSpeed && Math.abs(m.target - M) <= m.restDelta;
      }
      return s.value = s.done ? m.target : M, s;
    },
    toString: () => {
      const _ = Math.min(Ul(D), Xl), M = Eo((A) => D.next(_ * A).value, _, 30);
      return _ + "ms " + M;
    }
  };
  return D;
}
const ds = /* @__PURE__ */ Object.assign(hc, {
  applyToOptions: (n) => {
    const e = ql(n, 100, hc);
    return n.ease = e.ease, n.duration = /* @__PURE__ */ un(e.duration), n.type = "keyframes", n;
  }
});
function os({ keyframes: n, velocity: e = 0, power: t = 0.8, timeConstant: r = 325, bounceDamping: i = 10, bounceStiffness: s = 500, modifyTarget: o, min: a, max: l, restDelta: u = 0.5, restSpeed: c }) {
  const h = n[0], d = {
    done: !1,
    value: h
  }, f = (_) => _ < a || _ > l, g = (_) => a === void 0 ? l : l === void 0 || Math.abs(a - _) < Math.abs(l - _) ? a : l;
  let p = t * e;
  const m = h + p, x = o ? o(m) : m;
  x !== m && (p = x - h);
  const T = (_) => -p * Math.exp(-_ / r), w = (_) => {
    const M = T(_);
    d.done = Math.abs(M) <= u, d.value = d.done ? x : _ ? x + M : h;
  };
  let v, b;
  const D = (_) => {
    f(d.value) && (v = _, b = ds({
      keyframes: [d.value, g(d.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -T(_) / r * 1e3,
      damping: i,
      stiffness: s,
      restDelta: u,
      restSpeed: c
    }));
  };
  return D(0), {
    calculatedDuration: null,
    next: (_) => {
      let M = !1;
      return !b && v === void 0 && (M = !0, w(_), D(_)), v !== void 0 && _ >= v ? b.next(_ - v) : (!M && w(_), d);
    }
  };
}
const Qo = [
  "setup",
  // Compute
  "read",
  // Read
  "resolveKeyframes",
  // Write/Read/Write/Read
  "preUpdate",
  // Compute
  "update",
  // Compute
  "preRender",
  // Compute
  "render",
  // Write
  "postRender"
  // Compute
];
function w0(n) {
  let e = /* @__PURE__ */ new Set(), t = /* @__PURE__ */ new Set(), r = !1, i = !1, s;
  const o = /* @__PURE__ */ new Set();
  let a;
  function l(c) {
    o.has(c) && (t.add(c), n());
    try {
      (s = c)(a);
    } catch (h) {
      queueMicrotask(() => {
        throw h;
      });
    }
  }
  const u = {
    /**
     * Schedule a process to run on the next frame.
     */
    schedule: (c, h = !1, d = !1) => {
      const f = d && r, g = f ? e : t;
      return h && o.add(c), f && c !== s && g.delete(c), g.add(c), c;
    },
    /**
     * Cancel the provided callback from running on the next frame.
     */
    cancel: (c) => {
      t.delete(c), o.delete(c);
    },
    /**
     * Execute all schedule callbacks.
     */
    process: (c) => {
      if (a = c, r) {
        i = !0;
        return;
      }
      r = !0;
      const h = e;
      e = t, t = h, e.forEach(l), e.clear(), s = void 0, r = !1, i && (i = !1, u.process(c));
    }
  };
  return u;
}
const S0 = 40;
function A0(n, e, t = {
  delta: 0,
  timestamp: 0,
  isProcessing: !1
}) {
  let r = !1, i = !0;
  const s = () => r = !0, o = {}, a = {};
  for (const w of Qo) {
    const v = o[w] = w0(s);
    a[w] = (b, D = !1, _ = !1) => (r || x(), v.schedule(b, D, _));
  }
  const { setup: l, read: u, resolveKeyframes: c, preUpdate: h, update: d, preRender: f, render: g, postRender: p } = o, m = () => {
    const w = Ln.useManualTiming, v = w ? t.timestamp : performance.now();
    r = !1, w || (t.delta = i ? 1e3 / 60 : Math.max(Math.min(v - t.timestamp, S0), 1)), t.timestamp = v, t.isProcessing = !0, l.process(t), u.process(t), c.process(t), h.process(t), d.process(t), f.process(t), g.process(t), p.process(t), t.isProcessing = !1, r && e && (i = !1, n(m));
  }, x = () => {
    r = !0, i = !0, t.isProcessing || n(m);
  };
  return { schedule: a, cancel: (w) => {
    for (let v = 0; v < Qo.length; v++)
      o[Qo[v]].cancel(w);
  }, state: t, steps: o };
}
const $h = /* @__PURE__ */ A0(typeof requestAnimationFrame < "u" ? requestAnimationFrame : Mo, !0, Tn), nn = $h.schedule, M0 = $h.cancel, C0 = (n) => {
  const e = ({ timestamp: t }) => n(t);
  return {
    start: (t = !0) => nn.update(e, t),
    stop: () => M0(e),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => Tn.isProcessing ? Tn.timestamp : nt.now()
  };
}, ei = (n) => Math.round(n * 1e5) / 1e5, D0 = (n) => (e) => typeof e == "string" && e.startsWith(n), P0 = /* @__PURE__ */ D0("var(--"), Kl = (n) => P0(n) ? E0.test(n.split("/*")[0].trim()) : !1, E0 = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function ea(n) {
  return typeof n != "string" ? !1 : n.split("/*")[0].includes("var(--");
}
const Gl = (n) => typeof n == "number", Xh = {
  test: Gl,
  parse: parseFloat,
  transform: (n) => n
}, as = {
  test: Gl,
  parse: parseFloat,
  transform: (n) => fi(0, 1, n)
}, Es = {
  test: Gl,
  parse: parseFloat,
  transform: (n) => n,
  default: 1
}, Uh = /-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?/giu, k0 = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+(?:e[-+]?\d+)?%?[,\s]+){2}-?[\d.]+(?:e[-+]?\d+)?%?\s*(?:[,/]\s*)?(?:(?:\b\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?)?%?\))$/iu, Hl = (n, e) => (t) => !!(typeof t == "string" && k0.test(t) && t.startsWith(n) || e && t != null && Object.prototype.hasOwnProperty.call(t, e)), qh = (n, e, t) => (r) => {
  if (typeof r != "string")
    return r;
  const [i, s, o, a] = r.match(Uh);
  return {
    [n]: parseFloat(i),
    [e]: parseFloat(s),
    [t]: parseFloat(o),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, ta = {
  test: (n) => typeof n == "number",
  parse: parseFloat,
  transform: (n) => Math.round(fi(0, 255, n))
}, Kh = ({ red: n, green: e, blue: t, alpha: r = 1 }) => "rgba(" + ta.transform(n) + ", " + ta.transform(e) + ", " + ta.transform(t) + ", " + ei(as.transform(r)) + ")", Xr = {
  test: /* @__PURE__ */ Hl("rgb", "red"),
  parse: /* @__PURE__ */ qh("red", "green", "blue"),
  transform: Kh
}, ks = (n, e, t) => {
  const r = n.substring(1 + e * t, 1 + (e + 1) * t);
  return t > 1 ? r : r + r;
};
function O0(n) {
  const e = n.length > 5 ? 2 : 1, t = ks(n, 3, e);
  return {
    red: parseInt(ks(n, 0, e), 16),
    green: parseInt(ks(n, 1, e), 16),
    blue: parseInt(ks(n, 2, e), 16),
    alpha: t ? parseInt(t, 16) / 255 : 1
  };
}
const Ba = {
  test: /* @__PURE__ */ Hl("#"),
  parse: O0,
  transform: Kh
}, ps = /* @__NO_SIDE_EFFECTS__ */ (n) => ({
  test: (e) => typeof e == "string" && e.endsWith(n) && e.split(" ").length === 1,
  parse: parseFloat,
  transform: (e) => `${e}${n}`
}), An = /* @__PURE__ */ ps("deg"), ti = /* @__PURE__ */ ps("%"), Y = /* @__PURE__ */ ps("px"), R0 = /* @__PURE__ */ ps("vh"), F0 = /* @__PURE__ */ ps("vw"), dc = {
  ...ti,
  parse: (n) => ti.parse(n) / 100,
  transform: (n) => ti.transform(n * 100)
}, Ur = {
  test: /* @__PURE__ */ Hl("hsl", "hue"),
  parse: /* @__PURE__ */ qh("hue", "saturation", "lightness"),
  transform: ({ hue: n, saturation: e, lightness: t, alpha: r = 1 }) => "hsla(" + Math.round(n) + ", " + ti.transform(ei(e)) + ", " + ti.transform(ei(t)) + ", " + ei(as.transform(r)) + ")"
}, Nn = {
  test: (n) => Xr.test(n) || Ba.test(n) || Ur.test(n),
  parse: (n) => Xr.test(n) ? Xr.parse(n) : Ur.test(n) ? Ur.parse(n) : Ba.parse(n),
  transform: (n) => typeof n == "string" ? n : n.hasOwnProperty("red") ? Xr.transform(n) : Ur.transform(n),
  getAnimatableNone: (n) => {
    const e = Nn.parse(n);
    return e.alpha = 0, Nn.transform(e);
  }
}, I0 = /-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?/, L0 = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+(?:e[-+]?\d+)?%?[,\s]+){2}-?[\d.]+(?:e[-+]?\d+)?%?\s*(?:[,/]\s*)?(?:(?:\b\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?)?%?\))/i;
function N0(n) {
  return isNaN(n) && typeof n == "string" && jh(n);
}
const Gh = "number", Hh = "color", V0 = "var", z0 = "var(", pc = "${}", B0 = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+(?:e[-+]?\d+)?%?[,\s]+){2}-?[\d.]+(?:e[-+]?\d+)?%?\s*(?:[,/]\s*)?(?:(?:\b\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?(?![a-z]*\()/giu;
function jh(n) {
  const e = n.toString();
  return I0.test(e) || L0.test(e);
}
function ls(n) {
  const e = n.toString(), t = [], r = {
    color: [],
    number: [],
    var: []
  }, i = [];
  let s = 0;
  const a = e.replace(B0, (l) => (Nn.test(l) ? (r.color.push(s), i.push(Hh), t.push(Nn.parse(l))) : l.startsWith(z0) ? (r.var.push(s), i.push(V0), t.push(l)) : (r.number.push(s), i.push(Gh), t.push(parseFloat(l))), ++s, pc)).split(pc);
  return { values: t, split: a, indexes: r, types: i };
}
function W0(n) {
  return ls(n).values;
}
function jl({ split: n, types: e }) {
  const t = n.length;
  return (r) => {
    let i = "";
    for (let s = 0; s < t; s++)
      if (i += n[s], r[s] !== void 0) {
        const o = e[s];
        o === Gh ? i += ei(r[s]) : o === Hh ? i += Nn.transform(r[s]) : i += r[s];
      }
    return i;
  };
}
function Y0(n) {
  return jl(ls(n));
}
const $0 = (n, e) => typeof n == "number" ? e?.trim().endsWith("/") ? n : 0 : Nn.test(n) ? Nn.getAnimatableNone(n) : n;
function X0(n) {
  const e = ls(n);
  return jl(e)(e.values.map((r, i) => $0(r, e.split[i])));
}
const Hn = {
  test: N0,
  parse: W0,
  createTransformer: Y0,
  getAnimatableNone: X0
};
function na(n, e, t) {
  return t < 0 && (t += 1), t > 1 && (t -= 1), t < 1 / 6 ? n + (e - n) * 6 * t : t < 1 / 2 ? e : t < 2 / 3 ? n + (e - n) * (2 / 3 - t) * 6 : n;
}
function U0({ hue: n, saturation: e, lightness: t, alpha: r }) {
  n /= 360, e /= 100, t /= 100;
  let i = 0, s = 0, o = 0;
  if (!e)
    i = s = o = t;
  else {
    const a = t < 0.5 ? t * (1 + e) : t + e - t * e, l = 2 * t - a;
    i = na(l, a, n + 1 / 3), s = na(l, a, n), o = na(l, a, n - 1 / 3);
  }
  return {
    red: Math.round(i * 255),
    green: Math.round(s * 255),
    blue: Math.round(o * 255),
    alpha: r
  };
}
function ao(n, e) {
  return (t) => t > 0 ? e : n;
}
const hi = (n, e, t) => n + (e - n) * t, q0 = (n, e) => (t) => hi(n, e, t), ra = (n, e, t) => {
  const r = n * n, i = t * (e * e - r) + r;
  return i < 0 ? 0 : Math.sqrt(i);
}, K0 = [Ba, Xr, Ur], G0 = (n) => K0.find((e) => e.test(n));
function gc(n) {
  const e = G0(n);
  if (!e)
    return !1;
  let t = e.parse(n);
  return e === Ur && (t = U0(t)), t;
}
const mc = (n, e) => {
  const t = gc(n), r = gc(e);
  if (!t || !r)
    return ao(n, e);
  const i = { ...t };
  return (s) => (i.red = ra(t.red, r.red, s), i.green = ra(t.green, r.green, s), i.blue = ra(t.blue, r.blue, s), i.alpha = hi(t.alpha, r.alpha, s), Xr.transform(i));
}, Wa = /* @__PURE__ */ new Set(["none", "hidden"]);
function H0(n, e) {
  return Wa.has(n) ? (t) => t <= 0 ? n : e : (t) => t >= 1 ? e : n;
}
function Zl(n) {
  return typeof n == "number" ? q0 : typeof n == "string" ? Kl(n) ? ao : Nn.test(n) ? mc : J0 : Array.isArray(n) ? Zh : typeof n == "object" ? Nn.test(n) ? mc : j0 : ao;
}
function Zh(n, e) {
  const t = [...n], r = t.length, i = n.map((s, o) => Zl(s)(s, e[o]));
  return (s) => {
    for (let o = 0; o < r; o++)
      t[o] = i[o](s);
    return t;
  };
}
function j0(n, e) {
  const t = { ...n, ...e }, r = {};
  for (const i in t)
    n[i] !== void 0 && e[i] !== void 0 && (r[i] = Zl(n[i])(n[i], e[i]));
  return (i) => {
    for (const s in r)
      t[s] = r[s](i);
    return t;
  };
}
function Z0(n, e) {
  const t = [], r = { color: 0, var: 0, number: 0 };
  for (let i = 0; i < e.values.length; i++) {
    const s = e.types[i], o = n.indexes[s][r[s]], a = n.values[o] ?? 0;
    t[i] = a, r[s]++;
  }
  return t;
}
const J0 = (n, e) => {
  const t = ls(n), r = ls(e);
  return t.indexes.var.length === r.indexes.var.length && t.indexes.color.length === r.indexes.color.length && t.indexes.number.length >= r.indexes.number.length ? Wa.has(n) && !r.values.length || Wa.has(e) && !t.values.length ? H0(n, e) : Ih(Zh(Z0(t, r), r.values), jl(r)) : ao(n, e);
}, _c = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function Q0(n, e) {
  const t = _c.exec(n);
  if (!t)
    return;
  const r = _c.exec(e);
  if (!r || t[2] !== r[2])
    return;
  const i = t[2], s = parseFloat(t[1]), o = parseFloat(r[1]);
  return (a) => ei(hi(s, o, a)) + i;
}
function Jl(n, e, t) {
  if (typeof n == "number" && typeof e == "number" && typeof t == "number")
    return hi(n, e, t);
  if (typeof n == "string" && typeof e == "string") {
    const i = Q0(n, e);
    if (i)
      return i;
  }
  return Zl(n)(n, e);
}
function em(n, e, t) {
  const r = [], i = Ln.mix || Jl, s = n.length - 1;
  for (let o = 0; o < s; o++) {
    let a = t?.(n[o], n[o + 1]) || i(n[o], n[o + 1]);
    if (e) {
      const l = Array.isArray(e) ? e[o] || Mo : e;
      a = Ih(l, a);
    }
    r.push(a);
  }
  return r;
}
function tm(n, e, { clamp: t = !0, ease: r, mixer: i } = {}) {
  const s = n.length;
  if (s === 1)
    return () => e[0];
  if (s === 2 && e[0] === e[1])
    return () => e[1];
  const o = n[0] === n[1];
  n[0] > n[s - 1] && (n = [...n].reverse(), e = [...e].reverse());
  const a = em(e, r, i), l = a.length, u = (c) => {
    if (o && c < n[0])
      return e[0];
    let h = 0;
    if (l > 1)
      for (; h < n.length - 2 && !(c < n[h + 1]); h++)
        ;
    const d = /* @__PURE__ */ Vl(n[h], n[h + 1], c);
    return a[h](d);
  };
  return t ? (c) => u(fi(n[0], n[s - 1], c)) : u;
}
function Ql(n) {
  const e = [0], t = n.length - 1;
  for (let r = 1; r <= t; r++)
    e.push(r / t);
  return e;
}
function nm(n, e) {
  return n.map((t) => t * e);
}
function rm(n, e) {
  return n.map(() => e || Yl).splice(0, n.length - 1);
}
function En(n) {
  return im(n, Jl, tm);
}
function im({ duration: n = 300, keyframes: e, times: t, ease: r = "easeInOut", mixer: i }, s, o) {
  const a = typeof e[0] == "number" ? void 0 : i, l = /* @__PURE__ */ Co(r) ? r.map(ss) : ss(r) || Yl, u = {
    done: !1,
    value: e[0]
  };
  let c = o ? -1 : 0;
  if (o && !a) {
    for (let g = 1; g < e.length; g++)
      if (e[g] !== e[g - 1]) {
        if (c >= 0) {
          c = -2;
          break;
        }
        c = g - 1;
      }
  }
  const h = t && t.length === e.length ? t : Ql(e);
  if (c >= 0 || !o) {
    const g = h[c] * n, p = h[c + 1] * n, m = e[c], x = e[c + 1], T = Array.isArray(l) ? l[c] : l, w = (Ln.mix || s)(m, x), v = e.length - 2;
    return {
      calculatedDuration: n,
      next: (b) => (u.value = c && b < g ? w(0) : c < v && (b >= p || !n) ? typeof x == "number" ? x : w(1) : w(T(b >= p || !n ? 1 : b <= g ? 0 : (b - g) / (p - g))), u.done = b >= n, u)
    };
  }
  const d = nm(h, n), f = o(d, e, {
    ease: Array.isArray(l) ? l : rm(e, l),
    mixer: a
  });
  return {
    calculatedDuration: n,
    next: (g) => (u.value = f(g), u.done = g >= n, u)
  };
}
const sm = {
  decay: os,
  inertia: os,
  spring: ds
};
function Jh(n, e) {
  const { type: t } = n;
  typeof t == "string" && (n.type = t === "tween" || t === "keyframes" ? e : sm[t]);
}
function Bi(n, e) {
  const { options: t } = n;
  Jh(t, En);
  const { type: r, repeat: i = 0, repeatDelay: s = 0, repeatType: o, velocity: a = 0 } = t;
  let { keyframes: l } = t;
  const u = r || En;
  if (e && u === En && o !== "mirror") {
    yc(n, t.duration ?? 300, i, s), n.generator = void 0, n.mixKeyframes = void 0;
    return;
  }
  if (n.mixKeyframes = void 0, u !== En && typeof l[0] != "number") {
    const h = t.mixer?.(l[0], l[1]) || Jl(l[0], l[1]);
    n.mixKeyframes = (d) => h(d / 100), l = [0, 100];
  }
  const c = u(l === t.keyframes ? t : { ...t, keyframes: l });
  o === "mirror" && (n.mirroredGenerator = u({
    ...t,
    keyframes: [...l].reverse(),
    velocity: -a
  })), c.calculatedDuration === null && (c.calculatedDuration = Ul(c)), yc(n, c.calculatedDuration, i, s), n.generator = c;
}
function yc(n, e, t, r) {
  n.calculatedDuration = e, n.resolvedDuration = e + r, n.totalDuration = n.resolvedDuration * (t + 1) - r;
}
function Qh(n, e, t) {
  const { generator: r, totalDuration: i, mixKeyframes: s, mirroredGenerator: o, resolvedDuration: a } = n, { keyframes: l, repeat: u, repeatType: c, repeatDelay: h } = n.options;
  if (t) {
    const p = n.delayState || (n.delayState = {
      done: !1,
      value: void 0
    });
    return p.value = l[0], p;
  }
  let d = e, f = r;
  if (u) {
    const p = Math.min(e, i) / a;
    let m = Math.floor(p), x = p % 1;
    !x && p >= 1 && (x = 1), x === 1 && m--, m = Math.min(m, u + 1), m % 2 && (c === "reverse" ? (x = 1 - x, h && (x -= h / a)) : c === "mirror" && (f = o)), d = fi(0, 1, x) * a;
  }
  const g = f.next(d);
  return s && (g.value = s(g.value)), g;
}
const om = 40, am = (n, e) => e - n > om && !Ln.useManualTiming ? e : n;
function lm(n, e) {
  return {
    kind: n,
    animation: e,
    timestamp: nt.now(),
    frameTimestamp: Tn.timestamp,
    frameIsProcessing: Tn.isProcessing
  };
}
function um(n, e, t) {
  const r = globalThis.__MOTION_INSPECT__;
  if (r)
    try {
      r({
        ...lm("animation-start", n),
        options: t ? { ...e, ...t } : e
      });
    } catch {
    }
}
class ed {
  constructor() {
    this.isResolved = !1;
  }
  get finished() {
    return this._finished || (this._finished = this.isResolved ? Promise.resolve() : new Promise((e) => {
      this._resolve = e;
    }));
  }
  /** @internal */
  updateFinished() {
    this._finished = this._resolve = void 0, this.isResolved = !1;
  }
  /** @internal */
  notifyFinished() {
    this.isResolved = !0, this._resolve?.();
  }
  /**
   * Allows the animation to be awaited.
   *
   * @deprecated Use `finished` instead.
   */
  then(e, t) {
    return this.finished.then(e, t);
  }
}
const lo = /* @__PURE__ */ new WeakMap(), td = {}, Wi = /* @__PURE__ */ new Set(), Ya = (n, e) => {
  e ? Wi.add(n) : Wi.delete(n), Wi.size;
}, cm = 6;
let Yi = /* @__PURE__ */ new Map(), kn = /* @__PURE__ */ new Map();
const vc = (n) => n.size >= cm, nd = () => vc(kn) || vc(Yi), uo = /* @__PURE__ */ new Set();
let Sr = 1e3 / 60, $i = Sr, co = 0, fo = 0, pr = 0, Xi = 0, Os = 0, $a = 0, Ui = 0, ia;
const fm = () => Xi = performance.now(), Xa = 4, rd = () => {
  const n = performance.now();
  if (!pr || n - Xi > 500)
    return Ui = 0;
  $a += Math.max(n - Ui - Xa - 1, 0), Ui = n, setTimeout(rd, Xa);
}, ho = { computer: 2e3, touch: 100, max: 500 };
let bc;
const id = () => typeof matchMedia < "u" && (bc || (bc = matchMedia("(pointer:coarse)"))).matches, Ua = (n) => Math.max(kn.size, Yi.size) > n, sd = () => Ua(id() ? ho.touch : ho.computer), xc = (n) => $i > Sr * n && co > (Ua(ho.max) && id() ? Ua(ho.max * 2) ? 1 / 0 : Sr : Math.max(Sr, fo) / 4);
let ko = !1, po = 0, qa = 0, Ka = 30;
const hm = (n) => n.schedule(!0), Ga = (n) => {
  ko = n, po = 12, qa = 0, n ? (uo.forEach(hm), uo.clear()) : Wi.forEach(od);
}, dm = () => {
  const { timestamp: n } = Tn;
  if (pr && n - pr < 500 && ($i += (Math.min(n - pr, 100) - $i) * 0.1, co += (Math.max($a - Os, 0) - co) * 0.1, fo += (Os - fo) * 0.1, Sr = Math.max(4, Math.min(Sr, $i))), pr = n, $a = 0, Os = (Xi = performance.now()) - n, !ia && typeof MessageChannel < "u" && typeof requestAnimationFrame < "u") {
    const e = new MessageChannel();
    ia = e.port2, e.port1.onmessage = () => {
      Os += performance.now() - Xi, requestAnimationFrame(fm);
    };
  }
  Ui || (Ui = Xi, setTimeout(rd, Xa)), ia?.postMessage(0), !(po && --po) && (ko ? xc(1.1) ? qa = 0 : ++qa >= Ka && (Ka *= 2, Ga(!1)) : xc(1.25) ? Ga(!0) : Wi.forEach(od));
}, eu = (n) => !!(td.mark = ld) && nd() && !ko && sd() && !!uo.add(n), od = (n) => n.isScrolling || eu(n) && n.demote(!0), go = (n) => uo.delete(n), ad = () => {
  Yi = kn, kn = /* @__PURE__ */ new Map(), Yi.forEach((n, e) => n?.animation?.state === "running" && kn.set(e, n)), nd() && sd() ? dm() : (Ga(!0), ko = !1, po = pr = co = fo = 0, $i = Sr = 1e3 / 60, Ka = 30), Yi.size ? nn.postRender(ad) : pr = 0;
}, ld = (n, e) => {
  if (kn.has(n)) {
    e && kn.set(n, e);
    return;
  }
  kn.size || nn.postRender(ad), kn.set(n, e);
};
class ud extends ed {
  constructor(e, t, r, i, s) {
    super(), this.parent = e, this.options = t, this.value = r, this.plan = i, this.onDone = s, this.name = t.name, this.calculatedDuration = this.resolvedDuration = this.totalDuration = 0, this.stop = () => pm(this);
  }
  /**
   * Set the value, and call the transition's onUpdate.
   */
  update(e) {
    this.value.set(e), this.plan.transition.onUpdate?.(e);
  }
  /**
   * Keyframes are resolved: work out the generator and durations.
   */
  init() {
    this.resolver = void 0, !this.isStopped && (this.isReady = !0, this.composition && (this.canAccelerate = this.composition.canAccelerate(this.options)), Bi(this, this.canAccelerate), this.parent.onTrackReady(this), this.composition && this.parent.state === "running" && cd(this));
  }
  /**
   * Its time in ms, delay included: the shared clock's, or where a
   * native scroll timeline has it.
   */
  at(e) {
    return (this.scrollTimeline && this.group?.scrollTime(this)) ?? _d(this.parent, this, gm(this.parent, e));
  }
  sampleAt(e, t) {
    return this.sampleTime(this.at(e), t);
  }
  /**
   * Its value at a time in ms, delay included. Past its end that's its
   * final keyframe, unless `sampled`, which reads its generator there
   * too.
   */
  sampleTime(e, t, r) {
    this.generator || Bi(this);
    const { options: i, totalDuration: s } = this;
    return e -= i.delay || 0, !r && e >= s && i.type !== os ? Po(i.keyframes, i, t ? void 0 : i.finalKeyframe) : Qh(this, Math.max(e, 0), e < 0).value;
  }
  /**
   * Whether its group runs it on the compositor.
   */
  isAccelerated() {
    const { group: e } = this;
    return e && !e.isJS && this.canAccelerate && !this.isDone && e.tracks.has(this);
  }
  /**
   * A `transform` moves from WAAPI to the main thread, while too many
   * elements repaint.
   */
  demote() {
    const { parent: e } = this;
    this.native && (vd(e, this), this.generator || Bi(this), e.state === "running" && e.driver?.start());
  }
  /**
   * And back, from where the clock has it. One that follows a timeline
   * from the main thread stays there, as WAAPI would run it on a clock.
   */
  schedule() {
    const { parent: e, pooled: t } = this;
    if (!(this.native || this.isDone || this.isStopped || e.isStopped || e.isCancelled || e.unfollow || !t))
      try {
        const r = pd(this, ...t);
        r.playbackRate = e.playbackSpeed, _o(e, r);
      } catch {
      }
  }
  /**
   * Write where the compositor has it, and its velocity, to the value.
   */
  sync() {
    gd(this, (e) => this.sampleAt(e, !0));
  }
  /**
   * What a group of animations holds for this value: the shared animation, while
   * the value plays in it.
   */
  get grouped() {
    return this.parent;
  }
  /**
   * The value now, while WAAPI plays it and doesn't set it.
   */
  liveValue() {
    return this.native && !this.isDone || this.isAccelerated() ? this.sampleAt(nt.now()) : void 0;
  }
  get state() {
    return this.isDone ? "finished" : this.isStopped ? "idle" : this.parent.state;
  }
  get startTime() {
    return this.parent.startTime;
  }
  get speed() {
    return this.parent.playbackSpeed;
  }
  set speed(e) {
    this.parent.speed = e;
  }
  /**
   * Finish this value now, at its end, or played backwards, its start.
   * Inertia has no target to end at, only where it is by now.
   */
  complete() {
    this.isDone || (this.update(this.options.type === os ? this.sampleAt(nt.now()) : nu(this)), tu(this));
  }
}
function cd(n) {
  iu(n.parent, nt.now());
  const e = n.group = n.composition.join(n);
  e.isJS || e.schedule(!1);
}
function tu(n) {
  const { parent: e, group: t } = n;
  n.isDone || e.numDone++, n.isDone = !0, n.notifyFinished(), n.onDone(), n.pooled && go(n), n.plan.transition.onComplete?.(), t && !t.isFinishing && t.release(n), (n.native || t) && bd(e);
}
function nu(n) {
  const { options: e } = n;
  return Po(e.keyframes, e, e.finalKeyframe, n.parent.playbackSpeed);
}
function pm(n) {
  n.isStopped || (n.parent.state === "idle" || n.options.onStop?.(), n.isStopped = !0, n.resolver?.cancel(), wd(n), _m(n.parent, n));
}
const fd = {};
class hd extends ed {
  constructor(e) {
    super(), this.state = "idle", this.playbackSpeed = 1, this.tracks = [], this.startTime = this.holdTime = null, this.calculatedDuration = this.totalDuration = this.currentTime = this.numPending = this.numDone = this.numOut = 0, this.options = { driver: e }, this.stop = () => this.stopAnimation();
  }
  updateTime(e) {
    this.currentTime = this.holdTime ?? Math.round(e - this.startTime) * this.playbackSpeed;
  }
  /**
   * Add a value. Its track joins the clock once init() is called with
   * its keyframes resolved.
   */
  add(e, t, r, i) {
    const s = new ud(this, e, t, r, i);
    return this.tracks.push(s), this.numPending++, s;
  }
  onTrackReady(e, t = e) {
    um(t, e.options), this.numPending--, this.js?.start();
    const { calculatedDuration: r, totalDuration: i, options: s } = e;
    r > this.calculatedDuration && (this.calculatedDuration = r);
    const o = i + (s.delay || 0);
    o > this.totalDuration && (this.totalDuration = o);
  }
  /**
   * Start the clock, once every value is added.
   */
  start() {
    xd(this), this.options.autoplay === !1 ? Td(this) : qi(this, !1, !0), cr(this, (e) => _o(this, e));
  }
  /**
   * Play a track on WAAPI, pooled with the animation's other WAAPI values:
   * the shared animation controls each one directly, with timing worked out once
   * for the plan.
   */
  pool(e, t, r) {
    if (e.name === "transform" && !r[0].pseudoElement && (e.pooled = [t, r], eu(e)))
      return e.init();
    e.resolver = void 0;
    const i = mm(e, r);
    let s;
    i && ln?.[0] === this && ln[1] === t && ln[2] === i ? (ln[4][e.name] = e.options.keyframes, s = ln[3], mo.set(s, (mo.get(s) || 1) + 1), s.effect.setKeyframes(ln[4]), er(e.native = s, e)) : (s = pd(e, t, r), i && s.effect.setKeyframes && (ln || queueMicrotask(() => ln = void 0), ln = [this, t, i, s, dd]));
    const { duration: o, iterations: a } = r[0];
    e.calculatedDuration = e.resolvedDuration = o, e.totalDuration = o * a, e.isReady = !0, this.onTrackReady(e), _o(this, s);
  }
  /**
   * Run the clock again, for values that move to the main thread.
   */
  get js() {
    return this.isOffloaded ? this.driver : void 0;
  }
  tick(e) {
    if (this.startTime === null)
      return;
    iu(this, e);
    const { playbackSpeed: t, holdTime: r, totalDuration: i, tracks: s } = this;
    t && (this.startTime = Math.min(this.startTime, t > 0 ? e : e - i / t)), this.updateTime(e);
    const o = this.currentTime, a = t >= 0, l = r === null, u = this.state === "finished" && l, c = this.state === "running" && l, h = yd(this);
    let d = this.numPending, f = 0, g = !1;
    for (let p = 0; p < s.length; p++) {
      const m = s[p];
      if (m.isDone || m.isStopped || !m.isReady)
        continue;
      const { options: x } = m, T = x.delay || 0, w = m.totalDuration, v = _d(this, m, o, h) - (a ? T : -T), b = a ? v < 0 : v > w, D = u ? w : Math.max(v, 0);
      if (g || (g = !0, this.currentTime = D), m.native || !u && !this.isCancelling && m.isAccelerated()) {
        d++, f++;
        continue;
      }
      if (b && !u && m.value.get?.() === x.keyframes[0] && !m.plan.transition.onUpdate && !m.value.passiveEffect) {
        d++;
        continue;
      }
      m.generator || Bi(m);
      const _ = Qh(m, D, b);
      let { value: M } = _;
      const A = !b && (a ? m.calculatedDuration < 1 / 0 ? D >= w : _.done : D <= 0), S = u || c && A;
      S && x.type !== os && (M = nu(m)), m.update(M), S ? tu(m) : d++;
    }
    this.numOut && (this.tracks = s.filter((p) => !p.isStopped), this.numOut = 0), this.isOffloaded = d > 0 && d === f, !d && (c || u) && this.finish();
  }
  finish() {
    us(this, "finished"), bd(this);
  }
  stopAnimation() {
    for (const e of this.tracks)
      e.isStopped || Md(this, e);
    this.isStopped = !0, Sd(this), this.state !== "idle" && (us(this), ru(this, "onStop")), Ad(this);
  }
}
function gm(n, e) {
  return n.holdTime ?? Math.round((e - n.startTime) * n.playbackSpeed * 1e4) / 1e4;
}
function ru(n, e) {
  for (const t of n.tracks)
    t.isStopped || t.options[e]?.();
}
let ln, dd;
const mm = ({ name: n, plan: e, options: { delay: t, times: r, keyframes: i } }, [s, o]) => n !== "transform" && n !== "opacity" || s.pseudoElement || o || r ? "" : [
  s.duration,
  s.easing,
  s.iterations,
  s.direction,
  t,
  /**
   * Keyframe counts that differ would be spaced by the
   * browser over both, and a scroll timeline flattens the
   * easing of only some values.
   */
  i.length,
  e.base.allowFlatten
] + "", mo = /* @__PURE__ */ new WeakMap();
function pd(n, e, [t, r]) {
  const { name: i, keyframes: s, times: o, delay: a } = n.options, l = dd = {
    [i]: s
  };
  o && (l.offset = o), r && (l.easing = r);
  const u = u0(e, l, { ...t, delay: a });
  return er(n.native = u, n), u;
}
function _o(n, e) {
  if (n.isCancelled)
    return e.cancel();
  n.startTime !== null && (n.state === "paused" ? (e.pause(), e.currentTime = n.holdTime ?? 0) : (e.startTime = iu(n, nt.now()), n.holdTime === null || (e.currentTime = n.holdTime)));
}
function iu(n, e) {
  return n.startTime === n.pendingStartTime && (n.startTime = am(n.startTime, e)), n.pendingStartTime = void 0, n.startTime;
}
function cr(n, e, t) {
  for (const r of n.tracks) {
    const { native: i } = r;
    i && !r.isStopped && (t || !r.isScrolling) && e(i, r);
  }
}
function gd(n, e) {
  const t = nt.now(), { state: r, playbackSpeed: i } = n.parent, s = e(t);
  return n.value.setWithVelocity(r === "running" && i ? e(t - Na) : s, s, Na), s;
}
const md = (n, e) => n.sampleTime(n.at(e), !1, !0);
function _d(n, { calculatedDuration: e, options: t }, r, i = yd(n)) {
  return i ? r * (e + (t.delay || 0)) / i : r;
}
function yd(n) {
  return n.unfollow && /* @__PURE__ */ un(n.iterationDuration);
}
function vd(n, e) {
  const t = e.native, r = e.options.pseudoElement;
  e.native = void 0, er(t, e, !1), ln?.[3] === t && (ln = void 0);
  const i = (mo.get(t) || 1) - 1, s = i > 0;
  if (s && mo.set(t, i), s && t.effect.setKeyframes(t.effect.getKeyframes().map(({ [e.name]: o, ...a }) => a)), !e.isDone && n.startTime !== null) {
    const o = gd(e, (a) => md(e, a));
    r || Cd(e, o);
  }
  r || s || t.cancel();
}
function bd(n) {
  n.numDone < n.tracks.length - n.numOut || (n.startTime !== null && (n.currentTime = n.playbackSpeed < 0 ? 0 : n.totalDuration, us(n, "finished")), n.isInterrupted || n.notifyFinished());
}
function xd(n) {
  const { driver: e = C0, startTime: t } = n.options;
  n.driver || (n.driver = e((i) => {
    n.tick(i), n.isOffloaded && n.driver?.stop();
  })), ru(n, "onPlay");
  const r = n.driver.now();
  n.state === "finished" ? (n.updateFinished(), n.startTime = r + (n.playbackSpeed < 0 ? n.calculatedDuration : 0)) : n.holdTime !== null ? n.startTime = r - n.holdTime / (n.playbackSpeed || 1) : n.startTime || (n.startTime = t ?? (n.pendingStartTime = r)), n.holdTime = null, n.state = "running", n.driver.start();
}
function Td(n) {
  n.state = "paused", n.updateTime(nt.now()), n.holdTime = n.currentTime;
}
function qi(n, e, t) {
  for (const r of n.tracks) {
    const { group: i } = r;
    !r.composition || !r.isReady || r.isStopped || r.isDone || r.scrollTimeline || (t ? cd(r) : i && !i.isJS && i.schedule(!1, e));
  }
}
function wd(n) {
  const { value: e } = n;
  e.animation === n && (e.animation = void 0);
}
function Sd(n) {
  n.tracks.forEach(wd);
}
function Ad(n) {
  for (const e of n.tracks)
    e.group?.release(e);
}
function us(n, e = "idle") {
  n.state = e, n.driver?.stop(), n.driver = void 0, n.startTime = n.holdTime = null;
}
function Md(n, e) {
  if (e.pooled && go(e), e.native)
    vd(n, e);
  else if (e.isAccelerated())
    e.sync();
  else {
    const t = nt.now();
    e.isReady && !e.isDone && n.startTime !== null && e.value.updatedAt !== t && (e.value.updatedAt = t, e.update(md(e, t)));
  }
}
function _m(n, e) {
  Md(n, e), e.group?.release(e), e.isReady || n.numPending--, e.isDone && (e.isDone = !1, n.numDone--), n.isInterrupted = !0, n.numOut++, n.numOut === n.tracks.length && us(n);
}
function ym() {
  const n = this.tracks;
  if (er(this), !n[0].options.pseudoElement) {
    for (const e of n) {
      const t = nu(e);
      e.update(t), Cd(e, t);
    }
    this.cancel();
  }
  n.forEach((e) => e.isStopped || tu(e));
}
const Cd = (n, e) => {
  const t = n.value.owner.current;
  t && oo(t, n.name, e);
};
function er(n, e, t = !0) {
  let r = n.tracks || [];
  for (const i of e ? [e] : r)
    i.pooled && Ya(i, !!e && t);
  r = e ? r.filter((i) => i !== e).concat(t ? e : []) : [], n.tracks = r.length ? r : void 0, n.onfinish = r.length ? ym : null;
}
const vm = {};
function Dd(n, e) {
  const t = /* @__PURE__ */ Zg(n);
  return () => vm[e] ?? t();
}
const bm = /* @__PURE__ */ Dd(() => window.ScrollTimeline !== void 0, "scrollTimeline"), gr = (n) => n * 180 / Math.PI, Ha = (n) => {
  const e = gr(Math.atan2(n[1], n[0]));
  return ja(e);
}, xm = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scaleZ: () => 1,
  scale: (n) => (Math.abs(n[0]) + Math.abs(n[3])) / 2,
  rotate: Ha,
  rotateZ: Ha,
  skewX: (n) => gr(Math.atan(n[1])),
  skewY: (n) => gr(Math.atan(n[2])),
  skew: (n) => (Math.abs(n[1]) + Math.abs(n[2])) / 2
}, ja = (n) => (n = n % 360, n < 0 && (n += 360), n), Tc = Ha, wc = (n) => Math.hypot(n[0], n[1]), Sc = (n) => Math.hypot(n[4], n[5]), Tm = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: wc,
  scaleY: Sc,
  scaleZ: (n) => Math.hypot(n[8], n[9], n[10]),
  scale: (n) => (wc(n) + Sc(n)) / 2,
  rotateX: (n) => ja(gr(Math.atan2(n[6], n[5]))),
  rotateY: (n) => ja(gr(Math.atan2(-n[2], n[0]))),
  rotateZ: Tc,
  rotate: Tc,
  skewX: (n) => gr(Math.atan(n[4])),
  skewY: (n) => gr(Math.atan(n[1])),
  skew: (n) => (Math.abs(n[1]) + Math.abs(n[4])) / 2
};
function Za(n) {
  return n.includes("scale") ? 1 : 0;
}
function su(n, e) {
  if (!n || n === "none")
    return Za(e);
  const t = n.match(/^matrix(3d)?\(([-\d.e\s,]+)\)$/u);
  if (!t)
    return Za(e);
  const r = (t[1] ? Tm : xm)[e], i = t[2].split(",").map((s) => parseFloat(s));
  return typeof r == "function" ? r(i) : i[r];
}
let Ja = !1, Qa, el;
function wm(n) {
  Ja = !0;
  try {
    n();
  } finally {
    Ja = !1, Qa = el = void 0;
  }
}
const Sm = (n, e) => ((!Ja || n !== Qa) && (Qa = n, el = getComputedStyle(n).transform || "none"), su(el, e)), Am = /* @__PURE__ */ new Set([
  "brightness",
  "contrast",
  "saturate",
  "opacity"
]);
function Mm(n) {
  const [e, t] = n.slice(0, -1).split("(");
  if (e === "drop-shadow")
    return n;
  const [r] = t.match(Uh) || [];
  if (!r)
    return n;
  const i = t.replace(r, "");
  let s = Am.has(e) ? 1 : 0;
  return r !== t && (s *= 100), e + "(" + s + i + ")";
}
const Cm = /\b([a-z-]*)\(.*?\)/gu, Dm = /* @__PURE__ */ Object.assign({}, Hn, {
  getAnimatableNone: (n) => {
    const e = n.match(Cm);
    return e ? e.map(Mm).join(" ") : n;
  }
}), Pm = /* @__PURE__ */ Object.assign({}, Hn, {
  getAnimatableNone: (n) => {
    const e = Hn.parse(n);
    return Hn.createTransformer(n)(e.map((r) => typeof r == "number" ? 0 : typeof r == "object" ? { ...r, alpha: 1 } : r));
  }
});
let Ac, Mc, sa;
function Pd(n, e) {
  return n === Ac && e === Mc || (sa = (n === "filter" || n === "WebkitFilter" ? Dm : n === "mask" || n === "WebkitMask" ? Pm : Hn).getAnimatableNone(e), Ac = n, Mc = e), sa;
}
function Ed(n) {
  for (let e = 1; e < n.length; e++)
    n[e] ?? (n[e] = n[e - 1]);
}
const tr = [
  "transformPerspective",
  "x",
  "y",
  "z",
  "translateX",
  "translateY",
  "translateZ",
  "scale",
  "scaleX",
  "scaleY",
  "scaleZ",
  "rotate",
  "rotateX",
  "rotateY",
  "rotateZ",
  "skew",
  "skewX",
  "skewY"
], wn = /* @__PURE__ */ new Set([...tr, "pathRotation"]), Cc = (n) => n === Xh || n === Y, Em = /* @__PURE__ */ new Set(["x", "y", "z"]), km = /* @__PURE__ */ tr.filter((n) => !Em.has(n));
function Om(n) {
  const e = [];
  return km.forEach((t) => {
    const r = n.getValue(t);
    if (r !== void 0) {
      const i = r.get(), s = Za(t);
      if (i === s)
        return;
      e.push([t, i]), r.set(s);
    }
  }), e;
}
const Rm = /* @__PURE__ */ new Set(["bottom", "right"]);
function Dc(n, e, t, r, i, s) {
  const o = parseFloat(n);
  if (!isNaN(o))
    return o;
  const { min: a, max: l } = e()[t], u = l - a;
  return s === "border-box" ? u : u - parseFloat(r) - parseFloat(i);
}
const Pc = ({ transform: n }) => su(n, "x"), Ec = ({ transform: n }) => su(n, "y"), oa = {
  // Dimensions
  width: ({ width: n, paddingLeft: e = "0", paddingRight: t = "0", boxSizing: r }, i) => Dc(n, i, "x", e, t, r),
  height: ({ height: n, paddingTop: e = "0", paddingBottom: t = "0", boxSizing: r }, i) => Dc(n, i, "y", e, t, r),
  top: ({ top: n }) => parseFloat(n),
  left: ({ left: n }) => parseFloat(n),
  bottom: ({ top: n }, e) => {
    const { y: t } = e();
    return parseFloat(n) + (t.max - t.min);
  },
  right: ({ left: n }, e) => {
    const { x: t } = e();
    return parseFloat(n) + (t.max - t.min);
  },
  // Transform, including translate longform names
  x: Pc,
  y: Ec,
  translateX: Pc,
  translateY: Ec
}, Ar = /* @__PURE__ */ new Set();
let tl = !1, nl = !1, rl = !1;
function kd() {
  if (nl) {
    const n = [], e = /* @__PURE__ */ new Set(), t = /* @__PURE__ */ new Set();
    Ar.forEach((i) => {
      i.needsMeasurement && (n.push(i), e.add(i.element), Rm.has(i.name) && t.add(i.element));
    });
    const r = /* @__PURE__ */ new Map();
    t.forEach((i) => {
      const s = Om(i);
      s.length && (r.set(i, s), i.render());
    }), n.forEach((i) => i.measureInitialState()), e.forEach((i) => {
      i.render();
      const s = r.get(i);
      s && s.forEach(([o, a]) => {
        i.getValue(o)?.set(a);
      });
    }), n.forEach((i) => i.measureEndState()), n.forEach((i) => {
      i.suspendedScrollY !== void 0 && window.scrollTo(0, i.suspendedScrollY);
    });
  }
  nl = !1, tl = !1, Ar.forEach((n) => n.complete(rl)), Ar.clear();
}
function Od() {
  wm(() => Ar.forEach((n) => {
    n.readKeyframes(), n.needsMeasurement && (nl = !0);
  }));
}
function yo() {
  rl = !0, Od(), kd(), rl = !1;
}
function Fm(n, e, t) {
  if (typeof n == "string") {
    if (Rh(n) || Fh(n))
      return parseFloat(n);
    if (!Hn.test(n) && Hn.test(t))
      return Pd(e, t);
  }
  return n ?? void 0;
}
function Im(n, e, t, r) {
  n.setCurrent(e), r && t?.latestValues && (t.latestValues[r] = e);
}
class Rd {
  constructor(e, t, r, i, s, o = !1) {
    this.state = "pending", this.needsMeasurement = !1, this.unresolvedKeyframes = [...e], this.onComplete = t, this.name = r, this.motionValue = i, this.element = s, this.isAsync = o;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (Ar.add(this), tl || (tl = !0, nn.read(Od), nn.resolveKeyframes(kd))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: e, name: t, element: r, motionValue: i } = this;
    if (e[0] === null) {
      const s = i?.get(), o = e[e.length - 1];
      if (s !== void 0)
        e[0] = s;
      else if (r && t) {
        const a = Fm(r.readValue(t, o), t, o);
        a !== void 0 && (e[0] = a);
      }
      if (e[0] === void 0 && (e[0] = o), i && s === void 0) {
        const a = e[0];
        e.some((l) => l !== null && l !== a) ? Im(i, a, r, t) : i.set(a);
      }
    }
    Ed(e);
  }
  measureInitialState() {
  }
  measureEndState() {
  }
  complete(e = !1) {
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, e), Ar.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (Ar.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
function Lm(n, e) {
  n.numPending && yo();
  const t = e.timeline && bm();
  let r = !1;
  for (const i of n.tracks) {
    const { options: s } = i;
    if (i.isStopped)
      continue;
    t && i.schedule();
    const { native: o } = i;
    i.plan.base.allowFlatten && (o ? o.effect?.updateTiming({ easing: "linear" }) : (s.type = "keyframes", s.ease = "linear", /**
     * Not that of a spring made into an easing.
     */
    s.duration = i.plan.base.duration, i.isReady && Bi(i))), o && t && (er(o), i.isScrolling = !0, o.timeline = e.timeline, e.onAttach?.(o)), i.composition && (t && i.canAccelerate ? i.scrollTimeline = e : i.observe(), i.group?.schedule(!0)), !i.isScrolling && !i.scrollTimeline && (r = !0);
  }
  return r && n.follow(e), () => n.unfollow?.();
}
const Nm = () => {
  fd.attach = Lm;
}, cs = (n, e) => e && typeof n == "number" ? e.transform(n) : n, kc = {
  test: (n) => typeof n == "number",
  parse: parseFloat,
  transform: Math.round
}, Fd = {
  rotate: An,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: An,
  rotateX: An,
  rotateY: An,
  rotateZ: An,
  scale: Es,
  scaleX: Es,
  scaleY: Es,
  scaleZ: Es,
  skew: An,
  skewX: An,
  skewY: An,
  distance: Y,
  translateX: Y,
  translateY: Y,
  translateZ: Y,
  x: Y,
  y: Y,
  z: Y,
  perspective: Y,
  transformPerspective: Y,
  opacity: as,
  originX: dc,
  originY: dc,
  originZ: Y
}, ni = /* @__PURE__ */ Object.assign({
  // Border props
  borderWidth: Y,
  borderTopWidth: Y,
  borderRightWidth: Y,
  borderBottomWidth: Y,
  borderLeftWidth: Y,
  borderRadius: Y,
  borderTopLeftRadius: Y,
  borderTopRightRadius: Y,
  borderBottomRightRadius: Y,
  borderBottomLeftRadius: Y,
  // Positioning props
  width: Y,
  maxWidth: Y,
  height: Y,
  maxHeight: Y,
  top: Y,
  right: Y,
  bottom: Y,
  left: Y,
  inset: Y,
  insetBlock: Y,
  insetBlockStart: Y,
  insetBlockEnd: Y,
  insetInline: Y,
  insetInlineStart: Y,
  insetInlineEnd: Y,
  // Spacing props
  padding: Y,
  paddingTop: Y,
  paddingRight: Y,
  paddingBottom: Y,
  paddingLeft: Y,
  paddingBlock: Y,
  paddingBlockStart: Y,
  paddingBlockEnd: Y,
  paddingInline: Y,
  paddingInlineStart: Y,
  paddingInlineEnd: Y,
  margin: Y,
  marginTop: Y,
  marginRight: Y,
  marginBottom: Y,
  marginLeft: Y,
  marginBlock: Y,
  marginBlockStart: Y,
  marginBlockEnd: Y,
  marginInline: Y,
  marginInlineStart: Y,
  marginInlineEnd: Y,
  // Typography
  fontSize: Y,
  // Misc
  backgroundPositionX: Y,
  backgroundPositionY: Y
}, Fd, {
  zIndex: kc,
  // SVG
  fillOpacity: as,
  strokeOpacity: as,
  numOctaves: kc
}), Vm = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Oc = {}, il = (n, e, t = cs(e, Fd[n])) => (Oc[n] || (Oc[n] = (Vm[n] || n) + "(")) + t + ")", Id = (n, e) => (typeof e == "number" ? e : parseFloat(e)) === (n.startsWith("scale") ? 1 : 0);
function Ld(n, e, t, r = tr) {
  let i = "";
  for (let o = 0; o < r.length; o++) {
    const a = r[o], l = n[a];
    if (l === void 0)
      continue;
    const u = t && (e[a] = cs(l, ni[a]));
    Id(a, l) || (i += (i && " ") + il(a, l, u || void 0));
  }
  const s = n.pathRotation;
  return s && (i += (i && " ") + il("rotate", s)), t ? t(e, i) : i || "none";
}
const qr = ([n, e, t, r]) => `cubic-bezier(${n}, ${e}, ${t}, ${r})`, sl = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ qr([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ qr([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ qr([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ qr([0.33, 1.53, 0.69, 0.99])
}, Oo = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform"
]), zm = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/, Bm = (n) => n.some((e) => typeof e == "string" && zm.test(e)), Wm = ({ mixer: n, keyframes: e }) => n && typeof e[0] != "number" && e.some((t, r) => r && n(e[r - 1], t)), Ym = /* @__PURE__ */ new Set([
  "color",
  "backgroundColor",
  "outlineColor",
  "fill",
  "stroke",
  "borderColor",
  "borderTopColor",
  "borderRightColor",
  "borderBottomColor",
  "borderLeftColor"
]), Nd = () => !Ln.useManualTiming && Object.hasOwnProperty.call(Element.prototype, "animate");
function Vd(n, e) {
  const { onUpdate: t, transformTemplate: r } = n.motionValue.owner.getProps();
  return !t && !n.hasOnUpdate && (!e || !r) && n.type !== "inertia" && !Wm(n);
}
function $m(n) {
  const { motionValue: e, name: t, repeatDelay: r, repeatType: i, damping: s, keyframes: o } = n, a = !!(t && Oo.has(t));
  if (!a && !(t && Ym.has(t)))
    return !1;
  const l = e?.owner?.current;
  return !(l instanceof HTMLElement) && !(l instanceof SVGElement) ? !1 : Nd() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (a || Bm(o)) && !r && i !== "mirror" && s !== 0 && Vd(n, t === "transform");
}
const ou = /* @__PURE__ */ Dd(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), zd = {}, ol = 50, aa = /* @__PURE__ */ new Map(), Xm = (n, e, t) => {
  n = Math.ceil(n);
  let r = aa.get(n);
  if (!r) {
    const i = r = /* @__PURE__ */ new Set();
    aa.set(n, r), setTimeout(() => {
      aa.delete(n), i.forEach((s) => s());
    }, n - e);
  }
  return r.add(t), () => r.delete(t);
}, Rc = 16, Um = 100, Fc = /* @__PURE__ */ new WeakMap(), qm = (n, e) => {
  let t = Fc.get(n);
  return t?.[0] !== e && Fc.set(n, t = [e, Eo(n, e + 1, 1)]), t[1];
}, Km = (n, e) => {
  if (/* @__PURE__ */ $l(n))
    return qr(n);
  const t = typeof n == "string" && sl[n];
  return t && t[0] !== "c" ? t : qm(ss(n), e);
}, Ic = (n, e) => n - e, Bd = (n) => n.motionValue.owner, Wd = (n) => lo.get(n), la = ({ state: n }) => n === "idle" || n === "finished", dn = (n) => !n.scrollTimeline && (n.parent.holdTime !== null || !n.speed), ua = (n) => n.startTime + ((n.options.delay || 0) + n.totalDuration) / n.speed, fr = (n, e) => {
  const t = n.getValue(e);
  return t ? t.get() : n.latestValues?.[e];
}, ca = (n) => {
  let e = "";
  for (const t in n)
    e += il(t, n[t]) + " ";
  return e || "none";
}, Gm = { canAccelerate: jm, join: e_ }, Hm = (n, e, t) => (n !== "pathRotation" && wn.has(n) || t && n !== "transform" && Oo.has(n)) && e.owner?.current instanceof HTMLElement && Nd() && ou() ? Gm : void 0;
function jm(n) {
  const e = Bd(n);
  return (
    /**
     * A literal transform, or pathRotation, replaces or adds to the
     * transform we'd build. styleEffect builds its own as "none".
     */
    (fr(e, "transform") || "none") === "none" && !fr(e, "pathRotation") && /**
     * Layout animations write transform every frame.
     */
    !e.projection?.isProjecting() && /**
     * onUpdate, transformTemplate, inertia and custom mixers stay on
     * the main thread. Mixer is asked last, as it's user code.
     */
    Vd(n, !0)
  );
}
function Zm(n, e) {
  const { startTime: t, calculatedDuration: r, resolvedDuration: i, totalDuration: s, options: o } = n;
  let { speed: a } = n;
  const { keyframes: l, repeat: u, repeatType: c, repeatDelay: h, type: d, delay: f } = o, g = fi(2, ol, Math.ceil(r / Na));
  let { ease: p, times: m } = o, x = m || Ql(l), T;
  if (!(i < 1 / 0) || !a || c === "mirror" || e && u || x.length !== l.length || x[0] || x[x.length - 1] !== 1 || x.some((A, S) => S && A <= x[S - 1]))
    return;
  if (d === En)
    p ?? (p = "easeInOut"), T = x.slice(1).map((A, S) => Km(/* @__PURE__ */ Co(p) ? p[S] || "linear" : p, g));
  else {
    const A = parseFloat(l[0]), S = parseFloat(l[1]) - A;
    if (!(Math.abs(S) > 0))
      return;
    x = [0, 1], T = [
      Eo((R) => (parseFloat(n.sampleTime(f + R * r, !0)) - A) / S, g + 1, 1)
    ];
  }
  let w = l, v = t + f / a, b = u ? i : s, D = u + 1;
  const _ = c === "reverse", M = () => {
    x.unshift(0), w = [w[0], ...w], T.unshift("linear");
  };
  if (e) {
    if (f) {
      const A = s / (f + s);
      x = x.map((S) => 1 - A + S * A), M();
    }
    v = b = 0, D = a = 1;
  } else if (u && h) {
    const A = r / i, S = _ ? (1 - A) / 2 : 0;
    x = [...x.map((R) => S + R * A), 1], w = [...w, w[w.length - 1]], T.push("linear"), _ && (M(), v -= S * i / a), D -= 1 - A - S;
  }
  return [
    v,
    b,
    D,
    /**
     * Over a scroll timeline nothing repeats, as checked above.
     */
    u && _ ? "alternate" : "normal",
    a,
    x,
    w,
    T
  ];
}
let Nr;
const Jm = (n, e) => n.length === e.length && n.every((t, r) => t === e[r]);
let xi;
const fa = 100, Qm = (n) => {
  xi || queueMicrotask(() => {
    const e = xi;
    xi = void 0, e.forEach((t) => t());
  }), (xi || (xi = [])).push(n);
};
function e_(n) {
  const e = Bd(n.options), t = Wd(e.current) || t_(e);
  return t.tracks.add(n), t;
}
function t_(n) {
  const e = n.current, t = /* @__PURE__ */ new Set();
  let r = {}, i = [], s = [];
  const o = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Map();
  let l;
  const u = () => be(!0), c = (E) => {
    clearTimeout(l), E === void 0 || (l = setTimeout(u, E));
  };
  let h, d, f, g = 0, p = 0, m = !1, x = !1, T, w = !1, v = !1, b = !1, D = !1, _ = !1, M = -1 / 0;
  const A = (E) => {
    for (const k of t)
      if (k.name === E)
        return !0;
  }, S = () => {
    const E = {};
    let k;
    for (const I of tr) {
      const O = fr(n, I);
      O !== void 0 && (k = E[I] = O);
    }
    o.forEach((I) => {
      const O = fr(n, I);
      O !== void 0 && oo(e, I, O);
    }), k !== void 0 && oo(e, "transform", Ld(E, {}));
  }, R = (E = !0) => {
    E && S(), clearTimeout(l), T?.(), h = void 0, d && (d.onfinish = d.oncancel = null, d.cancel(), d = f = void 0, $.isScrolling = !1, Ya($, !1));
  }, P = (E) => {
    const k = {};
    r = {}, s = [];
    for (const I of t) {
      const { name: O } = I;
      k[O] = I, wn.has(O) || (s.push(O), o.add(O), dn(I) && (r[O] = I.sampleAt(E)));
    }
    return i = tr.filter((I) => {
      const O = k[I];
      if (O && !dn(O))
        return !0;
      const pe = r[I] = O ? O.sampleAt(E) : fr(n, I);
      return pe !== void 0 && !Id(I, pe);
    }), k;
  }, V = () => {
    const E = i.length ? { transform: [] } : {};
    for (const k of s)
      E[k] = [];
    return E;
  }, z = (E, k) => {
    const I = c0(e, E, k);
    return I.oncancel = () => d === I && ne(), d || Ya($, !0), d = I;
  }, K = (E, k) => {
    const I = {};
    let O, pe = !1;
    const B = [], ce = i.concat(s), U = {};
    for (const J of ce) {
      const L = E[J];
      if (!L || dn(L))
        continue;
      const ve = Zm(L, k);
      if (!ve)
        return;
      I[J] = ve;
      const { curve: ge } = L.options;
      ge && !(U[ge]?.[1] >= ve[1]) && (U[ge] = ve);
    }
    for (const J in I) {
      const L = I[J], ve = U[E[J].options.curve];
      if (ve && (L[1] = ve[1], L[7] = ve[7]), O) {
        if (L[2] !== O[2] || L[3] !== O[3] || L[4] !== O[4])
          return;
        pe || (pe = Math.abs(L[0] - O[0]) > 1 || Math.abs(L[1] - O[1]) > 1);
      }
      O || (O = L);
    }
    if (!O)
      return null;
    let { 0: H, 1: q, 2: oe, 3: C, 4: ye } = O;
    const Re = Object.values(I);
    if (pe) {
      if (oe !== 1 || !(ye > 0))
        return;
      H = Math.min(...Re.map((L) => L[0])), q = Math.max(...Re.map(([L, ve]) => (L - H) * ye + ve));
      let J = H;
      for (const [L, ve] of [...Re].sort((ge, Fe) => ge[0] - Fe[0])) {
        if (L > J + 1)
          return;
        J = Math.max(J, L + ve / ye);
      }
      for (const L of Re) {
        const ve = (L[0] - H) * ye;
        L[5] = L[5].map((ge) => (ve + ge * L[1]) / q);
      }
    }
    for (const J of Re)
      for (const L of J[5])
        B.includes(L) || B.push(L);
    if (B.sort(Ic), Re.every((J) => J[5].length === B.length)) {
      const J = [], L = V();
      let ve = !0;
      for (let ge = 0; ge < B.length; ge++) {
        const Fe = {};
        let Ge;
        for (const Xe of ce) {
          const Ze = I[Xe], ee = Ze ? Ze[6][ge] : r[Xe];
          Ze && ee !== Ze[6][ge + 1] && (Ge && Ge !== Ze[7][ge] && (ve = !1), Ge = Ze[7][ge]), L[Xe] ? L[Xe].push(ee) : Fe[Xe] = ee;
        }
        L.transform?.push(ca(Fe)), ge < B.length - 1 && J.push(Ge || "linear");
      }
      if (ve)
        return [
          H,
          q,
          oe,
          C,
          ye,
          B,
          L,
          J
        ];
    }
    const Oe = oe === 1 && !k, ae = (J) => H + J * q / ye, ke = (J, L) => {
      const ve = J.length - 1, ge = J.indexOf(L);
      return ge >= 0 || L > J[ve] ? ge >= 0 ? ge : ve : J.findIndex((Fe) => Fe > L) - 1;
    }, Ae = (J, L) => L >= 0 && L < J.length - 1 && J[L] !== J[L + 1], Te = B.slice(1).map((J, L) => {
      let ve = "linear", ge, Fe = !0;
      for (const Ge in I) {
        const { 5: Xe, 6: Ze, 7: ee } = I[Ge], Dt = ke(Xe, B[L]);
        if (!Ae(Ze, Dt))
          continue;
        const xt = ee[Dt];
        ((Xe[Dt] !== B[L] || Xe[Dt + 1] !== J) && (k || xt !== "linear") || ge && ge !== xt) && (Fe = !1), ve = ge = xt;
      }
      if (Fe)
        return ve;
    });
    let le = 0;
    if (Te.forEach((J, L) => J === void 0 && (le += B[L + 1] - B[L])), le && !Oe)
      return;
    const at = Math.max(2 * Rc * ye / q, 2 * le / ol), De = [], We = [], lt = V(), Ht = (J, L, ve) => {
      const ge = {};
      for (const Fe of ce) {
        let Ge = r[Fe];
        if (I[Fe]) {
          const { 5: Xe, 6: Ze } = I[Fe], ee = ke(Xe, B[L]);
          if (Ge = Ze[Math.max(ee, 0)], Ae(Ze, ee) && (ve || Xe[ee] !== J)) {
            const Dt = Ge;
            if (Ge = E[Fe].sampleAt(ae(J)), typeof Ge != typeof Dt)
              return !0;
          }
        }
        lt[Fe] ? lt[Fe].push(Ge) : ge[Fe] = Ge;
      }
      lt.transform?.push(ca(ge)), De.push(J);
    };
    for (let J = 0; J < B.length; J++) {
      if (Ht(B[J], J))
        return;
      if (J < Te.length) {
        const L = Te[J];
        if (L === void 0) {
          for (let ve = B[J] + at; ve < B[J + 1] - at / 2; ve += at)
            if (We.push("linear"), Ht(ve, J, !0))
              return;
        }
        We.push(L || "linear");
      }
    }
    return w = pe, [
      H,
      q,
      oe,
      C,
      ye,
      De,
      lt,
      We
    ];
  }, X = (E, k) => {
    const I = [k, i + "", s + ""];
    for (const B of i.concat(s)) {
      const ce = E[B];
      if (ce && !dn(ce)) {
        const { delay: U, velocity: H, times: q, keyframes: oe } = ce.options;
        I.push(ce.plan, ce.startTime, ce.speed, U, H, q + "", oe.length, ...oe);
      } else
        I.push(r[B]);
    }
    let O;
    if (Nr && Jm(Nr[0], I))
      [, O, w] = Nr;
    else {
      if (O = K(E), !O)
        return O;
      Nr || nn.postRender(() => Nr = void 0), Nr = [I, O, w];
    }
    const pe = [...O];
    return pe[6] = { ...O[6] }, pe;
  }, F = (E, k) => {
    let I = 1 / 0;
    const O = [], pe = [];
    for (const q of t) {
      if (q.speed < 0)
        return;
      dn(q) || (pe.push(q), I = Math.min(I, ua(q)));
    }
    if (!(I < 1 / 0))
      return;
    const B = I - k, ce = Math.max(Rc, B / ol);
    for (let q = k; q < I; q += ce)
      O.push(q);
    O.push(I);
    for (const q of pe) {
      const { startTime: oe, speed: C, resolvedDuration: ye, options: Re } = q, { delay: Oe, repeat: ae, repeatType: ke } = Re;
      if (!ae || ke !== "loop")
        continue;
      const Ae = oe + Oe / C, Te = ye / C;
      for (let le = Ae + Te * Math.ceil((k - Ae) / Te); le < I; le += Te)
        le > k && O.push(le, le + 0.01);
    }
    O.sort(Ic);
    const U = (q, oe) => {
      const C = E[q];
      return C && !dn(C) ? C.sampleAt(oe) : r[q];
    }, H = V();
    for (const q of O) {
      const oe = {};
      for (const C of i)
        oe[C] = U(C, q);
      H.transform?.push(ca(oe));
      for (const C of s)
        H[C].push(U(C, q));
    }
    return [
      k,
      B,
      1,
      "normal",
      1,
      O.map((q) => (q - k) / B),
      H
    ];
  }, Z = (E) => {
    b = !1, a.clear();
    for (const ae of t)
      a.set(ae, [ae.at(E), ae.speed, dn(ae)]);
    const k = P(E);
    w = !1;
    let I = X(k, E);
    if (I === void 0 && (I = F(k, E)), R(!1), I === null)
      return S(), !0;
    if (!I)
      return;
    let [O, pe, B, ce, U, H, q, oe] = I, C = 0;
    if (B === 1 && U > 0) {
      const ae = Object.values(q), ke = (le) => ae.map((at) => at[le]) + "";
      let Ae = 0, Te = H.length - 1;
      for (; Ae < Te && ke(Ae + 1) === ke(Ae); )
        Ae++;
      for (; Te > Ae && ke(Te - 1) === ke(Te); )
        Te--;
      if (Ae < Te) {
        const le = H[Ae], at = H[Te] - le;
        O += le * pe / U, C = (1 - H[Te]) * pe, pe *= at, H = H.slice(Ae, Te + 1).map((We) => (We - le) / at);
        for (const We in q)
          q[We] = q[We].slice(Ae, Te + 1);
        oe && (oe = oe.slice(Ae, Te));
        const De = Math.floor((O - fa) / fa) * fa - E;
        if (De > 0)
          return t.forEach((We) => We.sync()), c(h = De), !0;
      }
    }
    let ye = null, Re = !1;
    for (const ae in q) {
      const ke = q[ae];
      ke.some((Ae) => Ae !== ke[0]) ? (ye || (ye = {}))[ae] = ke : Re = !0;
    }
    Re && S(), ye && H.length > 2 && (ye.offset = H, oe?.some((ae) => ae !== "linear") && (ye.easing = oe)), g = O - E, p = pe * B + C;
    const Oe = z(ye, {
      duration: pe,
      iterations: B,
      direction: ce,
      endDelay: C,
      easing: H.length > 2 ? "linear" : oe?.[0] || "linear",
      fill: "both"
    });
    return U !== 1 && (Oe.playbackRate = U), Oe.startTime = nt.now() + g, B < 1 / 0 && (Oe.onfinish = u), !0;
  }, te = (E) => {
    a.clear();
    const k = K(P(nt.now()), !0);
    if (R(!1), !k)
      return k === null ? S() : ne(!0);
    const I = k[6];
    I.offset = k[5], I.easing = k[7];
    const O = z(I, { duration: 1e3, fill: "both" });
    O.timeline = E.timeline, E.onAttach ? E.onAttach(O) : O.play(), f = O, $.isScrolling = !0, go($);
  }, y = () => t.size ? !1 : (D = !0, go($), Wd(e) === $ && lo.delete(e), $.isJS || R(), !0), G = () => {
    const E = nt.now();
    if ($.isJS || ($.isFinishing = !0, t.forEach((B) => {
      if (B.state !== "running" || B.scrollTimeline)
        return;
      const { speed: ce } = B;
      (ce > 0 ? ua(B) <= E + 1 : ce < 0 && B.at(E) <= 1) && (B.complete(), r[B.name] = fr(n, B.name), a.has(B) || (m = !0));
    }), $.isFinishing = !1), x = !1, D || (t.forEach((B) => la(B) && t.delete(B)), y()))
      return;
    let k = !1;
    for (const B of t) {
      const { scrollTimeline: ce } = B;
      if (!B.canAccelerate || k !== !1 && ce !== k)
        return ne(!0);
      k = ce;
    }
    if (!k && eu($))
      return ne(!0);
    $.isJS && ($.isJS = !1, m = !0);
    const I = m, O = _, pe = v && d;
    if (m = _ = v = !1, k)
      return te(k);
    if (b || (b = !!pe), !pe && (I || b || !zd.retime?.(t, a, d, h, g, p, c, E, O))) {
      if (O) {
        if (E - M < Um)
          return ne();
        M = E;
      }
      if (!Z(E))
        return ne(!0);
    } else if (h !== void 0 && !O)
      return;
    Se(E), t.forEach((B) => dn(B) && B.sync());
  }, Se = (E) => {
    if (T?.(), !d || !w)
      return;
    let k = 1 / 0, I = 0;
    for (const O of t) {
      if (dn(O) || O.speed <= 0)
        continue;
      const pe = ua(O);
      pe > E + 1 && (k = Math.min(k, pe)), I = Math.max(I, pe);
    }
    k < I - 1 && (T = Xm(k, E, () => {
      const O = x;
      be(!1), v = !O;
    }));
  }, be = (E, k) => {
    D || (v = !1, m || (m = E), _ || (_ = !!k), x || (x = !0, Tn.isProcessing ? nn.render(G, !1, !0) : Qm(G)));
  }, ne = (E) => {
    if (!($.isJS || D))
      return t.forEach((k) => {
        k.isAccelerated() && k.sync(), E || (k.canAccelerate = !1);
      }), $.isJS = !0, a.clear(), R(), t.forEach((k) => la(k) || k.parent.js?.start()), t.forEach((k) => k.scrollTimeline && k.observe()), !0;
  }, $ = {
    tracks: t,
    isJS: !1,
    isFinishing: !1,
    schedule: be,
    demote: ne,
    scrollTime(E) {
      const k = !$.isJS && f?.effect?.getComputedTiming().progress;
      return typeof k == "number" ? k * E.iterationDuration * 1e3 : void 0;
    },
    /**
     * End the group now, rather than when it next builds, so the
     * element's transform is the caller's again as soon as its last
     * animation is stopped.
     */
    release(E) {
      la(E) && t.delete(E), y() || be(!0);
    },
    /**
     * An outside write. Rebuild once, but if it keeps happening, move
     * to the main thread.
     */
    check() {
      if (!$.isJS) {
        for (const E in r)
          if (fr(n, E) !== r[E] && !A(E))
            return be(!0, !0);
      }
    }
  };
  return lo.set(e, $), $;
}
const n_ = (n, e, t, r, i, s, o, a, l) => {
  let u, c = 0, h;
  for (const f of n) {
    h = f;
    const g = e.get(f);
    if (!g)
      return !1;
    const [p, m, x] = g, T = f.at(a), w = dn(f);
    if (x) {
      if (w && (T === p || !t))
        continue;
      return !1;
    }
    const v = (T - p) / m, b = w ? 0 : f.speed / m;
    if (u === void 0)
      u = v, c = b;
    else if (Math.abs(v - u) > 1 || b !== c)
      return !1;
  }
  if (r !== void 0) {
    if (u === void 0 || l && c)
      return !1;
    if (o(), c < 0)
      o(h.at(a) / -h.speed + 16);
    else if (c) {
      const f = (r - u) / c;
      if (f < 1)
        return !1;
      o(f);
    }
    return !0;
  }
  if (u === void 0 || !t)
    return !0;
  const d = u - i;
  return d < 0 && (l || i <= 0) || d >= s ? !1 : (c ? t.updatePlaybackRate && t.playState === "running" && Math.abs(Number(t.currentTime) - d) < 20 ? t.playbackRate !== c && t.updatePlaybackRate(c) : (t.playbackRate !== c && (t.playbackRate = c), t.startTime = a - d / c) : (t.startTime = null, t.currentTime = d), !0);
};
function Yd(n) {
  for (const e of n.tracks)
    e.isDone && (e.isDone = !1, n.numDone--, e.updateFinished());
}
function Lc(n, e, t) {
  Yd(n), n.state === "finished" && n.updateFinished(), n.currentTime = e;
  const { driver: r, playbackSpeed: i } = n;
  r ? (n.startTime === null || n.holdTime !== null || !i ? n.holdTime = e : n.startTime = r.now() - e / i, r.start(!1)) : (n.startTime = 0, n.state = "paused", n.holdTime = e, n.tick(e)), cr(n, (s, o) => {
    er(s, o), s.currentTime = e, n.holdTime === null && s.play();
  }), t && qi(n, !0);
}
const r_ = {
  get duration() {
    return this.numPending && yo(), /* @__PURE__ */ Rn(this.calculatedDuration);
  },
  get iterationDuration() {
    this.numPending && yo();
    let n = 0;
    for (const { calculatedDuration: e, options: t } of this.tracks)
      n = Math.max(n, e + (t.delay || 0));
    return /* @__PURE__ */ Rn(n);
  },
  play() {
    this.isStopped || (this.state === "finished" && Yd(this), this.isCancelled = !1, xd(this), cr(this, (n, e) => {
      er(n, e), n.play();
    }), qi(this, !1, !0));
  },
  pause() {
    Td(this), cr(this, (n) => _o(this, n)), qi(this);
  },
  complete() {
    this.state !== "running" && this.play(), this.state = "finished", this.holdTime = null, this.js?.start(), cr(this, (n) => n.finish());
  },
  cancel() {
    this.isCancelling = this.isCancelled = !0, this.holdTime = null, this.startTime = 0, this.tick(0), us(this), ru(this, "onCancel"), Sd(this), this.isCancelling = !1, cr(this, (n) => {
      er(n), n.cancel();
    }, !0), Ad(this);
  },
  get time() {
    return this.isOffloaded && this.tick(nt.now()), /* @__PURE__ */ Rn(this.currentTime);
  },
  set time(n) {
    Lc(this, /* @__PURE__ */ un(n), !0);
  },
  get speed() {
    return this.playbackSpeed;
  },
  set speed(n) {
    const e = this.playbackSpeed !== n && this.driver;
    e && this.updateTime(nt.now()), this.playbackSpeed = n, e && Lc(this, this.currentTime), cr(this, (t) => t.playbackRate = n), qi(this);
  },
  /**
   * Follow a timeline. The work is done by what `timelineSupport` holds,
   * which the code that makes animations to attach sets, so that
   * animations that are never attached don't carry it.
   */
  attachTimeline(n) {
    return fd.attach(this, n);
  },
  follow(n) {
    this.unfollow || (this.unfollow = (this.driver?.stop(), n.observe(this)));
  }
}, i_ = {
  observe() {
    const n = this.scrollTimeline;
    this.scrollTimeline = void 0, this.canAccelerate = !1, n && this.parent.follow(n);
  },
  get duration() {
    return this.isReady || yo(), /* @__PURE__ */ Rn(this.calculatedDuration);
  },
  get iterationDuration() {
    return this.duration + /* @__PURE__ */ Rn(this.options.delay || 0);
  },
  get time() {
    return this.parent.time;
  },
  set time(n) {
    this.parent.time = n;
  },
  play() {
    this.parent.play();
  },
  pause() {
    this.parent.pause();
  },
  cancel() {
    this.parent.cancel();
  },
  attachTimeline(n) {
    return this.parent.attachTimeline(n);
  }
}, Nc = (n, e) => {
  const t = Object.getOwnPropertyDescriptors(e);
  for (const r in t)
    t[r].enumerable = !1;
  Object.defineProperties(n, t);
};
let Vc;
const au = () => {
  Vc || (Vc = !0, Nc(hd.prototype, r_), Nc(ud.prototype, i_), zd.retime = n_);
};
function $d(n, e) {
  if (n)
    return typeof n == "function" ? ou() ? Eo(n, e) : "ease-out" : /* @__PURE__ */ $l(n) ? qr(n) : Array.isArray(n) ? n.map((t) => $d(t, e) || sl.easeOut) : sl[n];
}
function lu(n) {
  return typeof n == "function" && "applyToOptions" in n;
}
const zc = 30, Bc = (n) => !isNaN(parseFloat(n));
class s_ {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(e, t = {}) {
    this.canTrackVelocity = null, this.hasAnimated = !1, this.setCurrent(e), this.owner = t.owner;
  }
  setCurrent(e) {
    this.current = e, this.updatedAt = nt.now(), this.canTrackVelocity === null && e !== void 0 && (this.canTrackVelocity = Bc(this.current));
  }
  setPrevFrameValue(e = this.current) {
    this.prevFrameValue = e, this.prevUpdatedAt = this.updatedAt;
  }
  /**
   * Adds a function that will be notified when the `MotionValue` is updated.
   *
   * It returns a function that, when called, will cancel the subscription.
   *
   * When calling `onChange` inside a React component, it should be wrapped with the
   * `useEffect` hook. As it returns an unsubscribe function, this should be returned
   * from the `useEffect` function to ensure you don't add duplicate subscribers..
   *
   * ```jsx
   * export const MyComponent = () => {
   *   const x = useMotionValue(0)
   *   const y = useMotionValue(0)
   *   const opacity = useMotionValue(1)
   *
   *   useEffect(() => {
   *     function updateOpacity() {
   *       const maxXY = Math.max(x.get(), y.get())
   *       const newOpacity = transform(maxXY, [0, 100], [1, 0])
   *       opacity.set(newOpacity)
   *     }
   *
   *     const unsubscribeX = x.on("change", updateOpacity)
   *     const unsubscribeY = y.on("change", updateOpacity)
   *
   *     return () => {
   *       unsubscribeX()
   *       unsubscribeY()
   *     }
   *   }, [])
   *
   *   return <motion.div style={{ x }} />
   * }
   * ```
   *
   * @param subscriber - A function that receives the latest value.
   * @returns A function that, when called, will cancel this subscription.
   *
   * @deprecated
   */
  onChange(e) {
    return this.on("change", e);
  }
  on(e, t) {
    var r;
    return e === "change" ? (this.addChangeSubscriber(t), () => this.removeChangeSubscriber(t)) : ((r = this.events || (this.events = {}))[e] || (r[e] = new lc())).add(t);
  }
  /**
   * on("change"), without making a function to unsubscribe, for
   * subscribers that unsubscribe with removeChangeSubscriber().
   */
  addChangeSubscriber(e) {
    var t;
    if (!this.events?.change && !this.changeSubscriber)
      this.changeSubscriber = e;
    else {
      const i = (t = this.events || (this.events = {})).change || (t.change = new lc());
      this.changeSubscriber && (i.add(this.changeSubscriber), this.changeSubscriber = void 0), i.add(e);
    }
  }
  removeChangeSubscriber(e) {
    this.changeSubscriber === e ? this.changeSubscriber = void 0 : this.events?.change?.remove(e), this.stopIfUnobserved();
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    nn.read(() => {
      !this.changeSubscriber && !this.events?.change?.getSize() && this.stop();
    });
  }
  clearListeners() {
    this.changeSubscriber = void 0;
    for (const e in this.events)
      this.events[e].clear();
  }
  /**
   * Attaches a passive effect to the `MotionValue`.
   */
  attach(e, t) {
    this.passiveEffect = e, this.stopPassiveEffect = t;
  }
  /**
   * Sets the state of the `MotionValue`.
   *
   * @remarks
   *
   * ```jsx
   * const x = useMotionValue(0)
   * x.set(10)
   * ```
   *
   * @param latest - Latest value to set.
   * @param render - Whether to notify render subscribers. Defaults to `true`
   *
   * @public
   */
  set(e) {
    this.passiveEffect ? this.passiveEffect(e, this.boundUpdateAndNotify || (this.boundUpdateAndNotify = (t) => this.updateAndNotify(t))) : this.updateAndNotify(e);
  }
  setWithVelocity(e, t, r) {
    this.set(t), this.prev = void 0, this.prevFrameValue = e, this.prevUpdatedAt = this.updatedAt - r;
  }
  /**
   * Set the state of the `MotionValue`, stopping any active animations,
   * effects, and resets velocity to `0`.
   */
  jump(e, t = !0) {
    t && (this.updatedAt = nt.now(), this.stop()), this.updateAndNotify(e), this.prev = e, this.prevUpdatedAt = this.prevFrameValue = void 0, this.stopPassiveEffect?.();
  }
  dirty() {
    const { current: e, changeSubscriber: t } = this;
    t ? t(e) : this.events?.change?.notify(e);
  }
  addDependent(e) {
    (this.dependents || (this.dependents = /* @__PURE__ */ new Set())).add(e);
  }
  removeDependent(e) {
    this.dependents?.delete(e);
  }
  updateAndNotify(e) {
    const t = nt.now(), r = this.prev = this.current;
    if (this.updatedAt !== t && (this.prevFrameValue = r, this.prevUpdatedAt = this.updatedAt), this.current = e, this.updatedAt = t, this.canTrackVelocity === null && e !== void 0 && (this.canTrackVelocity = Bc(e)), e !== r && (this.dirty(), this.dependents))
      for (const i of this.dependents)
        i.dirty();
  }
  /**
   * Returns the latest state of `MotionValue`
   *
   * @returns - The latest state of `MotionValue`
   *
   * @public
   */
  get() {
    const e = this.animation?.liveValue?.();
    return e === void 0 ? this.current : e;
  }
  /**
   * The value as last set. Unlike get(), this doesn't read an animation
   * running on the compositor, which renders the value itself.
   */
  getCurrent() {
    return this.current;
  }
  /**
   * @public
   */
  getPrevious() {
    return this.prev;
  }
  /**
   * Returns the latest velocity of `MotionValue`
   *
   * @returns - The latest velocity of `MotionValue`. Returns `0` if the state is non-numerical.
   *
   * @public
   */
  getVelocity() {
    const e = nt.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || e - this.updatedAt > zc)
      return 0;
    const t = Math.min(this.updatedAt - this.prevUpdatedAt, zc), { current: r, prevFrameValue: i } = this;
    return /* @__PURE__ */ Jg(typeof r == "number" && typeof i == "number" ? r - i : parseFloat(r) - parseFloat(i), t);
  }
  /**
   * Registers a new animation to control this `MotionValue`. Only one
   * animation can drive a `MotionValue` at one time.
   *
   * ```jsx
   * value.start()
   * ```
   *
   * @param animation - A function that starts the provided animation
   */
  start(e) {
    return new Promise((t) => this.run(e, t));
  }
  /**
   * As start(), without making a promise, for animations started
   * internally, which complete through their own controls.
   */
  run(e, t) {
    this.stop(), this.hasAnimated = !0;
    let r = !1, i;
    i = e(() => {
      r = !0, this.events?.animationComplete?.notify(), this.animation === i && (this.animation = void 0), t?.();
    }), r || (this.animation = i), this.events?.animationStart?.notify();
  }
  /**
   * Stop the currently active animation.
   *
   * @public
   */
  stop() {
    this.animation && (this.animation.stop(), this.events?.animationCancel?.notify()), this.animation = void 0;
  }
  /**
   * Returns `true` if this value is currently animating.
   *
   * @public
   */
  isAnimating() {
    return !!this.animation;
  }
  /**
   * Destroy and clean up subscribers to this `MotionValue`.
   *
   * The `MotionValue` hooks like `useMotionValue` and `useTransform` automatically
   * handle the lifecycle of the returned `MotionValue`, so this method is only necessary if you've manually
   * created a `MotionValue` via the `motionValue` function.
   *
   * @public
   */
  destroy() {
    this.dependents?.clear(), this.events?.destroy?.notify(), this.clearListeners(), this.stop(), this.stopPassiveEffect?.();
  }
}
function Ro(n, e) {
  return new s_(n, e);
}
const Wc = (n, e) => e === "zIndex" ? !1 : !!(typeof n == "number" || Array.isArray(n) || typeof n == "string" && // It's animatable if we have a string
(Hn.test(n) || n === "0") && // And it contains numbers and/or colors
!n.startsWith("url("));
function o_(n) {
  const e = n[0];
  if (n.length === 1)
    return !0;
  for (let t = 0; t < n.length; t++)
    if (n[t] !== e)
      return !0;
}
function a_(n, e, t, r) {
  const i = n[0];
  if (i === null)
    return !1;
  if (e === "display" || e === "visibility")
    return !0;
  const s = n[n.length - 1], o = Wc(i, e), a = Wc(s, e);
  return !o || !a ? !1 : o_(n) || (t === "spring" || lu(t)) && r;
}
const l_ = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, u_ = (n) => ({
  type: "spring",
  stiffness: 550,
  damping: n === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), c_ = {
  type: "keyframes",
  duration: 0.8
}, f_ = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, h_ = (n, { keyframes: e }) => e.length > 2 ? c_ : wn.has(n) ? n.startsWith("scale") ? u_(e[1]) : l_ : f_;
function d_(n, e) {
  if (n?.inherit && e) {
    const { inherit: t, ...r } = n;
    return { ...e, ...r };
  }
  return n;
}
function p_(n, e) {
  const t = n?.[e] ?? n?.default ?? n;
  return t !== n ? d_(t, n) : t;
}
const g_ = /* @__PURE__ */ new Set([
  "when",
  "delay",
  "delayChildren",
  "staggerChildren",
  "staggerDirection",
  "repeat",
  "repeatType",
  "repeatDelay",
  "from",
  "elapsed",
  "out",
  "mixer"
]);
function m_(n) {
  for (const e in n)
    if (!g_.has(e))
      return !0;
  return !1;
}
function Xd(n) {
  n.duration = 0, n.type = "keyframes";
}
function __(n) {
  n.autoplay ?? (n.autoplay = !0), n.delay ?? (n.delay = 0), n.type ?? (n.type = "keyframes"), n.repeat ?? (n.repeat = 0), n.repeatDelay ?? (n.repeatDelay = 0), n.repeatType ?? (n.repeatType = "loop");
}
function y_(n, e) {
  if (n === e)
    return !0;
  let t = 0;
  for (const r in n) {
    if (r !== "delay" && r !== "times" && !v_(n[r], e[r]))
      return !1;
    t++;
  }
  for (const r in e)
    t--;
  return t === 0;
}
const v_ = (n, e) => n === e || Array.isArray(n) && Array.isArray(e) && n.length === e.length && n.every((t, r) => t === e[r]);
function b_(n, e, t, r) {
  const i = {
    ease: "easeOut",
    ...e,
    name: n,
    element: r,
    hasOnUpdate: !!e.onUpdate
  };
  i.onUpdate = i.onComplete = i.velocity = void 0, m_(e) || Object.assign(i, h_(n, { keyframes: t })), i.duration && (i.duration = /* @__PURE__ */ un(i.duration)), i.repeatDelay && (i.repeatDelay = /* @__PURE__ */ un(i.repeatDelay));
  const s = i.type === !1 || i.duration === 0 && !i.repeatDelay, o = !!(Ln.instantAnimations || Ln.skipAnimations || r?.shouldSkipAnimations || e.skipAnimations);
  return (s || o) && Xd(i), i.allowFlatten = !e.type && !e.ease, __(i), {
    transition: e,
    base: i,
    isInstant: s,
    isSkipped: o,
    isLong: t.length > 2,
    target: t[1]
  };
}
function x_(n) {
  if (!("ease" in n)) {
    const { ease: e } = n.base;
    n.ease = /* @__PURE__ */ Co(e) ? e : ss(e);
  }
  return n.ease;
}
function T_(n, e, t, r, i) {
  const s = n.plans || (n.plans = {});
  let o = s[e];
  return (!o || !y_(o.transition, t) || o.isLong !== r.length > 2 || o.target !== r[1] && (o.target === 0 || r[1] === 0) || o.base.element?.shouldSkipAnimations !== i?.shouldSkipAnimations) && (o = s[e] = b_(e, t, r, i)), o;
}
function Yc(n, e) {
  const { type: t, repeat: r = 0, repeatType: i, pseudoElement: s } = n;
  let { duration: o = 300 } = n;
  if (lu(t))
    ou() && ({ duration: o, ease: e } = t.applyToOptions({ ...n }));
  else if (t !== En)
    return !1;
  const a = $d(e === "anticipate" || e === "backInOut" || e === "circInOut" ? ss(e) : e, o), l = Array.isArray(a);
  return [
    {
      duration: o,
      easing: l ? "linear" : a,
      fill: "both",
      iterations: r + 1,
      direction: i === "reverse" ? "alternate" : "normal",
      pseudoElement: s
    },
    l ? a : void 0
  ];
}
function w_(n, e) {
  const t = [...n];
  if (t[0] === null) {
    const r = e.get();
    t[0] = r ?? t[t.length - 1], r === void 0 && e.set(t[0]);
  }
  return Ed(t), t;
}
function S_(n, e) {
  const { keyframes: t } = n, r = Math.abs(parseFloat(t[1]) - parseFloat(t[0])) || 100, i = [
    n.stiffness,
    n.damping,
    n.mass,
    n.duration,
    n.bounce,
    n.visualDuration,
    n.restDelta,
    n.restSpeed
  ] + "", s = i + r;
  if (!e[s]) {
    const o = ql(n, r, ds);
    e[s] = {
      ease: o.ease,
      duration: /* @__PURE__ */ un(o.duration),
      type: En,
      curve: i
    };
  }
  Object.assign(n, e[s]);
}
function A_(n, e, t, r, i) {
  const { options: s } = n, o = (l, u) => {
    const { name: c, type: h, velocity: d, delay: f } = s, g = a_(l, c, h, d);
    if (g || ((Ln.instantAnimations || !f) && n.update(Po(l, s, u)), l[0] = l[l.length - 1], Xd(s), s.repeat = 0), s.finalKeyframe = u, s.keyframes = l, i && g && S_(s, i), g && !n.composition && $m(s)) {
      Jh(s, En);
      const { plan: p } = n, m = s.type === En ? p.waapi ?? (p.waapi = Yc(s, p.base.ease)) : Yc(s, p.base.ease);
      if (n.isStopped || e.isStopped)
        return;
      if (m)
        try {
          return e.pool(n, t.owner.current, m);
        } catch {
        }
    }
    n.init();
  }, a = r && (r.KeyframeResolver || Rd);
  if (a) {
    const l = new a(s.keyframes, o, s.name, t, r);
    n.resolver = l, l.scheduleResolve();
  } else
    o(w_(s.keyframes, t));
}
const Ud = (n, e, t, r, i = {}, s, o, a, l) => (u) => {
  const c = n || {}, h = p_(i, e) || {}, d = Array.isArray(r) ? r : [null, r], f = T_(c, e, h, d, o), { base: g } = f, p = f.isSkipped ? 0 : -((i.elapsed || 0) - /* @__PURE__ */ un(h.delay || i.delay || 0));
  if (g.from !== void 0 && (d[0] = g.from), (f.isSkipped || f.isInstant && !p) && t.get() !== void 0) {
    const A = Po(d, h);
    if (A !== void 0) {
      nn.update(() => {
        t.set(A), h.onUpdate?.(A), u(), h.onComplete?.();
      });
      return;
    }
  }
  const m = "velocity" in h ? h.velocity : t.getVelocity(), x = s?.(e, t, a), T = c.animation || (c.animation = new hd(g.driver)), w = T.options;
  g.autoplay === !1 && (w.autoplay = !1), w.startTime ?? (w.startTime = g.startTime);
  const v = g.isSync ? void 0 : o, b = {
    ...g,
    element: v,
    ease: x ? g.ease : x_(f),
    keyframes: d,
    times: h.times,
    delay: p,
    velocity: m,
    motionValue: t
  }, { type: D } = b, _ = x && (D === "spring" || D === ds) && !m && (c.springs || (c.springs = {})), M = T.add(b, t, f, u);
  return M.composition = x, A_(M, T, t, v, _), n || T.start(), M;
}, M_ = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function C_(n) {
  const e = M_.exec(n);
  if (!e)
    return [,];
  const [, t, r, i] = e;
  return [`--${t ?? r}`, i];
}
function qd(n, e, t = 1) {
  const [r, i] = C_(n);
  if (!r)
    return;
  const s = window.getComputedStyle(e).getPropertyValue(r);
  if (s) {
    const o = s.trim();
    return Rh(o) ? parseFloat(o) : o;
  }
  return Kl(i) ? qd(i, e, t + 1) : i;
}
const Kd = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...tr
]), uu = (n) => !!(n && n.getVelocity), D_ = {
  test: (n) => n === "auto",
  parse: (n) => n
}, P_ = (n) => (e) => e.test(n), E_ = [Xh, Y, ti, An, F0, R0, D_], $c = (n) => E_.find(P_(n));
function k_(n) {
  return typeof n == "number" ? n === 0 : n !== null ? n === "none" || n === "0" || Fh(n) : !0;
}
const O_ = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function R_(n, e, t) {
  let r = 0, i;
  for (; r < n.length && !i; ) {
    const s = n[r];
    typeof s == "string" && !O_.has(s) && jh(s) && (i = n[r]), r++;
  }
  if (i && t)
    for (const s of e)
      n[s] !== i && (n[s] = Pd(t, i));
}
class F_ extends Rd {
  /**
   * Passes isAsync to the base constructor rather than setting it as a
   * class field, which would compile to a constructor that spreads
   * `arguments` into super(). That spread is slow in the interpreter,
   * and animate() constructs one resolver per value.
   */
  constructor(e, t, r, i, s) {
    super(e, t, r, i, s, !0);
  }
  /**
   * Keyframes that don't need reading from the DOM, or measuring,
   * resolve straight away rather than in the frame loop's batched read.
   */
  scheduleResolve() {
    if (this.canReadNow() && (this.readKeyframes(), !this.needsMeasurement))
      return this.complete();
    super.scheduleResolve();
  }
  canReadNow() {
    const { unresolvedKeyframes: e, element: t, motionValue: r } = this, i = e[0] ?? r?.get();
    if (!t?.current || i === void 0)
      return !1;
    for (let s = 0; s < e.length; s++)
      if (ea(s ? e[s] : i))
        return !1;
    return !0;
  }
  readKeyframes() {
    const { unresolvedKeyframes: e, element: t, name: r } = this;
    if (!t?.current)
      return;
    super.readKeyframes();
    for (let c = 0; c < e.length; c++) {
      let h = e[c];
      if (typeof h == "string" && (h = h.trim(), Kl(h))) {
        const d = qd(h, t.current);
        d !== void 0 && (e[c] = d), c === e.length - 1 && (this.finalKeyframe = h);
      }
    }
    if (this.resolveNoneKeyframes(), !Kd.has(r) || e.length !== 2)
      return;
    const [i, s] = e;
    if (typeof i == "number" && typeof s == "number")
      return;
    const o = $c(i), a = $c(s), l = ea(i), u = ea(s);
    if (l !== u && oa[r]) {
      this.needsMeasurement = !0;
      return;
    }
    if (o !== a)
      if (Cc(o) && Cc(a))
        for (let c = 0; c < e.length; c++) {
          const h = e[c];
          typeof h == "string" && (e[c] = parseFloat(h));
        }
      else oa[r] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: e, name: t } = this, r = [];
    for (let i = 0; i < e.length; i++)
      (e[i] === null || k_(e[i])) && r.push(i);
    r.length && R_(e, r, t);
  }
  measure() {
    const { element: e, name: t } = this;
    return oa[t](window.getComputedStyle(e.current), () => e.measureViewportBox());
  }
  measureInitialState() {
    const { element: e, unresolvedKeyframes: t, name: r } = this;
    if (!e?.current)
      return;
    r === "height" && (this.suspendedScrollY = window.pageYOffset), this.measuredOrigin = this.measure(), t[0] = this.measuredOrigin;
    const i = t[t.length - 1];
    i !== void 0 && this.motionValue?.jump(i, !1);
  }
  measureEndState() {
    const { element: e, unresolvedKeyframes: t } = this;
    if (!e?.current)
      return;
    this.motionValue?.jump(this.measuredOrigin, !1);
    const r = t.length - 1, i = t[r];
    t[r] = this.measure(), i !== null && this.finalKeyframe === void 0 && (this.finalKeyframe = i), this.resolveNoneKeyframes();
  }
}
function I_(n, e) {
  const t = n[n.length - 1];
  for (let r = 1; r <= e; r++) {
    const i = /* @__PURE__ */ Vl(0, e, r);
    n.push(hi(t, 1, i));
  }
}
const cu = [];
function L_(n) {
  Gd(n), cu.unshift(n);
}
function Gd(n) {
  Ao(cu, n);
}
function N_(n) {
  return cu.find((e) => e.test(n));
}
function Hd(n, e, t = {}, r, i) {
  au();
  const s = [], { velocity: o, path: a } = t, l = i || {}, u = t.reduceMotion ?? r?.shouldReduceMotion;
  a?.animateValues && r && (e = { ...e }, a.animateValues(n, e, t, 0, s));
  let c = !1;
  const h = r?.current instanceof HTMLElement;
  if (h)
    for (const f in e)
      c || (c = wn.has(f));
  for (const f in e) {
    if (f === "transition" || f === "transitionEnd")
      continue;
    const g = e[f];
    if (g === void 0)
      continue;
    const p = n(f), m = p.get();
    if (m !== void 0 && !p.isAnimating() && !Array.isArray(g) && g === m && !o) {
      nn.update(() => p.set(g));
      continue;
    }
    p.run(Ud(l, f, p, g, u && Kd.has(f) ? { type: !1 } : t, Hm, r, c)), p.animation && s.push(p.animation), h && !(wn.has(f) || Oo.has(f) || f.startsWith("origin") || f.startsWith("transition")) && ld(r.current, p);
  }
  i || l.animation?.start();
  const { transitionEnd: d } = e;
  if (d) {
    const f = () => nn.update(() => {
      for (const g in d)
        n(g).set(d[g]);
    });
    s.length ? Promise.all(s).then(f) : f();
  }
  return s;
}
function V_(n, e, t, r, i) {
  return Hd((s) => {
    let o = n.getValue(s);
    if (!o) {
      const a = e[s], l = B_(a) ?? n.readValue(s, a);
      o = n.getValue(s, l);
    }
    return o;
  }, e, t, r, i);
}
const z_ = (n, e, t, r, i, s) => V_(n.node(e), t, r, i, s);
function B_(n) {
  const e = Array.isArray(n) ? n[0] : void 0;
  return e === null ? void 0 : e;
}
const fu = /* @__PURE__ */ new WeakMap();
function W_(n) {
  return Nl(n) && "offsetHeight" in n && !("ownerSVGElement" in n);
}
function hu(n) {
  return Nl(n) && "ownerSVGElement" in n;
}
const mr = {};
function Y_(n, e, t) {
  if (n == null)
    return [];
  if (n instanceof EventTarget)
    return [n];
  if (typeof n == "string") {
    const r = e ? e.current : mr.current?.root || document, i = t?.[n] ?? r.querySelectorAll(n);
    return i ? Array.from(i) : [];
  }
  return Array.from(n).filter((r) => r != null);
}
const Xc = () => ({ min: 0, max: 0 }), $_ = () => ({
  x: Xc(),
  y: Xc()
}), X_ = {}, Uc = /* @__PURE__ */ new Map();
function U_(n) {
  let e = Uc.get(n);
  if (!e) {
    const t = {
      nodes: [],
      flush: () => {
        const { nodes: r } = t;
        t.nodes = [];
        for (let i = 0; i < r.length; i++)
          r[i].flush();
        t.nodes.length && n(t.flush);
      }
    };
    Uc.set(n, e = t);
  }
  return e;
}
class q_ {
  /**
   * @param step - The frameloop step writes are scheduled in. Defaults
   * to `frame.render`. Nodes that feed a render loop running in
   * `frame.render` (GPU scenes) should write in `frame.preRender`.
   * @param isSync - During a frame, write each change as it's made
   * rather than in `step`, for subjects a write can't make the browser
   * lay out, like plain objects and 3D scenes. Outside a frame, changes
   * still wait for `step`.
   */
  constructor(e = nn.render, t) {
    this.step = e, this.isSync = t, this.current = null, this.latestValues = {}, this.values = /* @__PURE__ */ new Map(), this.bindings = {}, this.pending = [], this.numPending = 0, this.batch = U_(e);
  }
  /**
   * Bind `value` to `name`, writing it with `render` whenever it changes.
   *
   * @param render - Writes to the subject. Reads `latestValues`, or the
   * motion value itself. Keys that write the same thing pass the same
   * function, marked `shared`.
   */
  set(e, t, r) {
    this.unbind(e);
    const { latestValues: i, isSync: s, onChange: o } = this, a = {
      render: r,
      value: t,
      onChange: void 0
    };
    if (this.bindings[e] = a, t) {
      this.values.set(e, t);
      const l = t.get();
      l !== void 0 && (i[e] = l, r && !this.isSilent && this.schedule(r)), t.addChangeSubscriber(a.onChange = (u) => {
        s && Tn.isProcessing ? r?.(u) : (i[e] = u, o?.call(this, e), r && this.schedule(r));
      });
    } else r && this.schedule(r);
    return () => {
      this.bindings[e] === a && (this.unbind(e), this.values.delete(e));
    };
  }
  unbind(e) {
    const t = this.bindings[e];
    if (!t)
      return;
    const { render: r } = t;
    if (this.stop(t), r)
      if (r.shared)
        this.schedule(r);
      else {
        const { pending: i } = this;
        for (let s = 0; s < this.numPending; s++)
          i[s] === r && (i[s] = i[--this.numPending]);
      }
    this.bindings[e] = void 0;
  }
  /**
   * Stop a binding listening to its value.
   */
  stop({ value: e, onChange: t, stop: r }) {
    t && e.removeChangeSubscriber(t), r?.();
  }
  /**
   * Bind a key to the subject, with the motion value it has, if any.
   */
  bindValue(e, t) {
    this.bind ? this.bind(this.current, this, e, t) : this.set(e, t);
  }
  /**
   * Add a motion value and bind it to the subject, if there is one.
   * A value that starts undefined (it's read from the subject when it
   * animates) leaves the key's latest value in place.
   */
  addValue(e, t) {
    if (t === this.values.get(e))
      return;
    if (this.current)
      return this.bindValue(e, t);
    this.unbind(e), this.values.set(e, t);
    const r = t.get();
    r !== void 0 && (this.latestValues[e] = r);
  }
  /**
   * Remove a motion value and what binds it to the subject.
   */
  removeValue(e) {
    this.unbind(e), this.values.delete(e), delete this.latestValues[e];
  }
  getValue(e, t) {
    let r = this.values.get(e);
    return !r && t !== void 0 && (r = Ro(t ?? this.getDefaultValue?.(e), {
      owner: this
    }), this.addValue(e, r)), r;
  }
  /**
   * The current value of a key, read from the subject if the node has
   * never been given one.
   */
  readValue(e, t) {
    return this.latestValues[e] ?? (this.current && this.read?.(this.current, e, t));
  }
  queue(e) {
    const { pending: t, numPending: r } = this;
    for (let i = 0; i < r; i++)
      if (t[i] === e)
        return;
    t[this.numPending++] = e;
  }
  /**
   * Have the node flushed in its step. `immediate`, so a flush asked
   * for by something else in the same step runs in this frame.
   */
  requestFlush() {
    if (this.isScheduled)
      return;
    this.isScheduled = !0;
    const { batch: e } = this;
    e.nodes.length || this.step(e.flush, !1, !0), e.nodes.push(this);
  }
  schedule(e) {
    this.requestFlush(), this.queue(e);
  }
  /**
   * Run the pending writes. Resetting the count first means a write
   * scheduled while flushing lands in the next frame, as with the
   * frameloop itself.
   */
  flush() {
    this.isScheduled = !1, this.isAllPending && (this.isAllPending = !1, this.queueAll());
    const { pending: e, numPending: t } = this;
    this.numPending = 0;
    for (let r = 0; r < t; r++)
      e[r]();
  }
  /**
   * Queue every key that has a value, or with `test`, those it passes.
   * One that hasn't been read from the subject yet has nothing to
   * write, and writing first could change what is read.
   */
  queueAll(e) {
    const { bindings: t, latestValues: r } = this;
    for (const i in t) {
      const s = t[i]?.render;
      s && r[i] !== void 0 && (!e || e(i)) && this.queue(s);
    }
  }
  /**
   * Write every key now, e.g. so the subject can be measured.
   */
  render() {
    this.current && (this.isAllPending = !0, this.flush());
  }
  measureViewportBox() {
    return $_();
  }
  getProps() {
    return X_;
  }
}
function du(n, { step: e, sync: t, nodes: r, ...i } = {}) {
  const s = /* @__PURE__ */ new WeakMap(), o = (u) => {
    const c = r?.get(u);
    return c?.bind === n ? c : s.get(u);
  }, a = (u) => {
    let c = o(u);
    return c || (c = new q_(e, t), c.current = u, c.bind = n, c.read = i.read, (r && !r.has(u) ? r : s).set(u, c)), c;
  };
  return Object.assign((u, c) => {
    const h = a(u), d = [];
    for (const f in c)
      d.push(n(u, h, f, c[f]));
    return () => {
      for (const f of d)
        f();
    };
  }, i, {
    get: (u, c) => o(u)?.getValue(c),
    flush: (u) => o(u)?.flush(),
    state: o,
    node: a
  });
}
const pu = (n, e, t) => {
  const r = n.shared || (n.shared = {});
  return r[e] || (r[e] = Object.assign(t(), { shared: !0 }));
}, K_ = /^(c[xy]|r[xy]?)$/, Us = (n, e) => cs(n.latestValues[e], ni[e] || (K_.test(e) ? Y : void 0)), G_ = {}, H_ = (n, e, t) => {
  const r = pu(e, "transform", () => {
    const o = [], a = (d) => e.values?.get(d)?.isAnimating(), l = e.scheduleRender ? void 0 : o, { style: u } = n, c = n.ownerSVGElement !== void 0 && n.tagName !== "svg", h = () => {
      lo.get(n)?.check();
      const { latestValues: d } = e;
      if (d.transform)
        return;
      const { transformTemplate: f } = e.getProps(), g = Ld(d, f ? {} : G_, f, l), p = g === "none" && u.transform && u.transform !== "none" && o.some(a);
      u.transform = p ? "translateX(0px)" : g, p && e.schedule?.(h), c && (u.transformOrigin || (u.transformOrigin = "50% 50%"), u.transformBox || (u.transformBox = d.transformBox || e.getProps().style?.transformBox || "fill-box"));
    };
    return Object.assign(h, { keys: o });
  }), { keys: i } = r, s = t ? tr.indexOf(t) : -1;
  if (s >= 0 && !i.includes(t)) {
    let o = i.length;
    for (; o && tr.indexOf(i[o - 1]) > s; )
      o--;
    i.splice(o, 0, t);
  }
  return r;
}, jd = (n, e, t) => wn.has(t) ? H_(n, e, t) : t.startsWith("origin") ? pu(e, "origin", () => () => {
  n.style.transformOrigin = `${Us(e, "originX") ?? "50%"} ${Us(e, "originY") ?? "50%"} ${Us(e, "originZ") ?? 0}`;
}) : j_(n, e, t), j_ = (n, e, t) => {
  const r = Oo.has(t);
  return () => {
    if (!r) {
      const i = e.values?.get(t);
      i?.isAnimating() && td.mark?.(n, i);
    }
    oo(n, t, Us(e, t));
  };
}, Z_ = (n, e, t, r) => e.set(t, r, jd(n, e, t)), J_ = (n) => W_(n) || hu(n), Zd = (n, e) => {
  if (wn.has(e))
    return Sm(n, e);
  const t = getComputedStyle(n), r = Do(e) ? t.getPropertyValue(e) : t[e];
  return typeof r == "string" && r.trim() || 0;
}, qc = /* @__PURE__ */ du(Z_, {
  nodes: fu
});
function al(n) {
  return n.replace(/([A-Z])/g, (e) => `-${e.toLowerCase()}`);
}
const Q_ = [
  "transform",
  "opacity",
  "clipPath",
  "filter",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function ey(n, e) {
  if (!(e in n))
    return !1;
  const t = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(n), e) || Object.getOwnPropertyDescriptor(n, e);
  return t && typeof t.set == "function";
}
const Kc = (n, { latestValues: e }, t, r = t) => {
  const i = ey(n, r);
  !i && (r.startsWith("data") || r.startsWith("aria")) && (r = al(r));
  const s = ni[t] || ni[r];
  return i ? () => {
    n[r] = cs(e[t], ni[t]);
  } : () => {
    const o = cs(e[t], s);
    o == null ? n.removeAttribute(r) : n.setAttribute(r, String(o));
  };
}, ty = (n) => wn.has(n) || n.startsWith("origin") || Do(n), ny = (n, e, t) => {
  const { latestValues: r } = e;
  return t.startsWith("path") && !wn.has(t) ? t === "pathOffset" ? () => {
    n.setAttribute("pathLength", "1"), n.setAttribute("stroke-dashoffset", `${-r.pathOffset}`);
  } : pu(e, "dash", () => () => {
    const { pathLength: i = 1, pathSpacing: s } = r;
    n.setAttribute("pathLength", "1"), n.setAttribute("stroke-dasharray", `${i} ${s ?? 1 - Number(i)}`);
  }) : t.startsWith("attr") ? Kc(n, e, t, Jd(t)) : t === "d" ? () => {
    const i = r.d?.replace(/path\(|["')]/g, "");
    i === void 0 ? n.removeAttribute(t) : n.setAttribute(t, i);
  } : (ty(t) || t in n.style && !(t === "offset" && n.tagName === "stop") ? jd : Kc)(n, e, t);
}, ry = (n, e, t, r) => e.set(t, r, ny(n, e, t)), iy = (n, e) => wn.has(e) ? ni[e]?.default || 0 : Do(e) || Q_.includes(e) ? Zd(n, e) || n.getAttribute(al(e)) || 0 : (e = Jd(e), n.getAttribute(al(e)) ?? n.getAttribute(e) ?? void 0), Gc = /* @__PURE__ */ du(ry, {
  nodes: fu
});
function Jd(n) {
  return n.replace(/^attr([A-Z])/, (e, t) => t.toLowerCase());
}
function sy({ top: n, left: e, right: t, bottom: r }) {
  return {
    x: { min: e, max: t },
    y: { min: n, max: r }
  };
}
function oy(n, e) {
  return n;
}
function ay(n, e) {
  return sy(oy(n.getBoundingClientRect()));
}
const ly = () => (Object.assign(qc, {
  test: J_,
  read: Zd
}), Object.assign(Gc, { test: hu, read: iy }), [qc, Gc]), uy = /* @__PURE__ */ ly();
function cy() {
  return ay(this.current);
}
function fy(n) {
  const e = uy[hu(n) ? 1 : 0], t = fu.get(n) || e.node(n);
  return t.KeyframeResolver || (t.KeyframeResolver = F_, t.measureViewportBox = cy, t.read || (t.read = e.read)), t;
}
function hy(n, e, t, r = fy(n), i) {
  return mr.current?.track(n), Hd((s) => r.getValue(s, null), e, t, r, i);
}
const dy = /* @__PURE__ */ du((n, e, t, r) => e.set(t, r, (i = r.get()) => {
  n[t] = i;
}), {
  test: (n) => Nl(n),
  read: (n, e) => {
    const t = n[e];
    return typeof t == "string" || typeof t == "number" ? t : void 0;
  },
  sync: !0
});
function Qd(n, e, t) {
  au();
  const r = uu(n) ? n : Ro(n);
  return r.run(Ud(void 0, "", r, e, t)), r.animation;
}
function gu(n) {
  return typeof n == "object" && !Array.isArray(n);
}
function ep(n, e, t, r) {
  return n == null ? [] : typeof n == "string" && gu(e) ? Y_(n, t, r) : n instanceof NodeList ? Array.from(n) : Array.isArray(n) ? n.filter((i) => i != null) : [n];
}
function py(n, e, t) {
  return n * (e + 1) + t * e;
}
function tp(n, e) {
  if (e.has(n))
    return e.get(n);
  const [, t, r] = n.match(/^(.+?)([+-][\d.]+)$/) || [];
  return e.has(t) ? Math.max(0, e.get(t) + parseFloat(r)) : void 0;
}
function gy(n, e, t, r) {
  return typeof e == "number" ? e : e.startsWith("-") || e.startsWith("+") ? Math.max(0, n + parseFloat(e)) : e === "<" ? t : e.startsWith("<") ? Math.max(0, t + parseFloat(e.slice(1))) : tp(e, r) ?? n;
}
function my(n, e, t) {
  for (let r = 0; r < n.length; r++) {
    const i = n[r];
    i.at > e && i.at < t && (Ao(n, i), r--);
  }
}
function _y(n, e, t, r, i, s) {
  let o = Hc.get(n);
  if (o === void 0) {
    o = -1 / 0;
    for (const { at: a } of n)
      a > o && (o = a);
  }
  o > i && my(n, i, s);
  for (let a = 0; a < e.length; a++) {
    const l = hi(i, s, r[a]);
    l > o && (o = l), n.push({
      value: e[a],
      at: l,
      easing: /* @__PURE__ */ Vh(t, a)
    });
  }
  Hc.set(n, o);
}
const Hc = /* @__PURE__ */ new WeakMap();
function yy(n, e, t = 0) {
  const r = e + 1 + e * t;
  for (let i = 0; i < n.length; i++)
    n[i] = n[i] / r;
}
function vy(n, e) {
  return n.at === e.at ? n.value === null ? 1 : e.value === null ? -1 : 0 : n.at - e.at;
}
const by = "easeInOut", xy = 20;
function Ty(n, { defaultTransition: e = {}, ...t } = {}, r, i, s) {
  const o = e.duration || 0.3, a = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = {}, c = /* @__PURE__ */ new Map();
  let h = 0, d = 0, f = 0;
  const g = (x, T) => {
    let w = T;
    const v = (b) => typeof b == "number" ? T + b : gy(d, b, h, c);
    for (let b = 0; b < x.length; b++) {
      const D = x[b];
      if (typeof D == "string") {
        c.set(D, d);
        continue;
      } else if (!Array.isArray(D)) {
        const P = D.at === void 0 ? d : v(D.at);
        "sequence" in D ? (h = d = P, d = g(D.sequence, P), h = P, w = Math.max(w, d)) : c.set(D.name, P);
        continue;
      }
      let [_, M, A = {}] = D;
      A.at !== void 0 && (d = v(A.at));
      let S = 0;
      const R = (P, V, z, K = 0, X = 0) => {
        const F = wy(P), { delay: Z = 0, times: te = Ql(F), type: y = e.type || "keyframes", repeat: G, repeatType: Se, repeatDelay: be = 0, ...ne } = V;
        let { ease: $ = e.ease || "easeOut", duration: E } = V;
        z.mixer || (z.mixer = V.mixer);
        const k = typeof Z == "function" ? Z(K, X) : Z, I = F.length, O = lu(y) ? y : i?.[y || "keyframes"];
        if (I <= 2 && O) {
          let U = 100;
          if (I === 2 && My(F)) {
            const oe = F[1] - F[0];
            U = Math.abs(oe);
          }
          const H = {
            ...e,
            ...ne
          };
          E !== void 0 && (H.duration = /* @__PURE__ */ un(E));
          const q = ql(H, U, O);
          $ = q.ease, E = q.duration;
        }
        E ?? (E = o);
        const pe = d + k;
        te.length === 1 && te[0] === 0 && (te[1] = 1);
        const B = te.length - F.length;
        if (B > 0 && I_(te, B), F.length === 1 && F.unshift(null), G && G < xy) {
          const U = E > 0 ? be / E : 0;
          E = py(E, G, be);
          const H = [...F], q = [...te];
          $ = Array.isArray($) ? [...$] : [$];
          const oe = [...$], C = Se === "reverse" || Se === "mirror";
          let ye = H, Re = oe;
          C && (ye = [...H].reverse(), Se === "reverse" && (Re = [...oe].reverse().map((Oe) => typeof Oe == "function" ? /* @__PURE__ */ zl(Oe) : Oe)));
          for (let Oe = 0; Oe < G; Oe++) {
            const ae = C && Oe % 2 === 0, ke = ae ? ye : H, Ae = ae ? Re : oe, Te = (Oe + 1) * (1 + U);
            U > 0 && (F.push(F[F.length - 1]), te.push(Te), $.push("linear")), F.push(...ke);
            for (let le = 0; le < ke.length; le++)
              te.push(q[le] + Te), $.push(le === 0 ? "linear" : /* @__PURE__ */ Vh(Ae, le - 1));
          }
          yy(te, G, U);
        }
        const ce = pe + E;
        _y(z, F, $, te, pe, ce), S = Math.max(k + E, S), f = Math.max(ce, f);
      };
      if (uu(_)) {
        const P = jc(_, l);
        R(M, A, Zc("default", P));
      } else {
        const P = ep(_, M, r, u), V = P.length;
        for (let z = 0; z < V; z++) {
          M = M, A = A;
          const K = P[z], X = jc(K, l);
          for (const F in M)
            R(M[F], Sy(A, F), Zc(F, X), z, V);
        }
      }
      h = d, d += S, w = Math.max(w, d);
    }
    return w;
  };
  g(n, 0), s && (s.duration = f, s.labels = c);
  const { type: p, ...m } = e;
  return l.forEach((x, T) => {
    for (const w in x) {
      const v = x[w];
      v.sort(vy);
      const b = [], D = [], _ = [];
      for (let A = 0; A < v.length; A++) {
        const { at: S, value: R, easing: P } = v[A];
        b.push(R), D.push(/* @__PURE__ */ Vl(0, f, S)), _.push(P || "easeOut");
      }
      D[0] !== 0 && (D.unshift(0), b.unshift(b[0]), _.unshift(by)), D[D.length - 1] !== 1 && (D.push(1), b.push(null)), a.has(T) || a.set(T, {
        keyframes: {},
        transition: {}
      });
      const M = a.get(T);
      M.keyframes[w] = b, M.transition[w] = {
        ...m,
        duration: f,
        ease: _,
        times: D,
        mixer: v.mixer || e.mixer,
        ...t
      };
    }
  }), a;
}
function jc(n, e) {
  return !e.has(n) && e.set(n, {}), e.get(n);
}
function Zc(n, e) {
  return e[n] || (e[n] = []), e[n];
}
function wy(n) {
  return Array.isArray(n) ? n : [n];
}
function Sy(n, e) {
  return n && n[e] ? {
    ...n,
    ...n[e]
  } : { ...n };
}
const Ay = (n) => typeof n == "number", My = (n) => n.every(Ay);
function Cy(n, e) {
  return uu(n) || typeof n == "number" || typeof n == "string" && !gu(e);
}
function np(n, e, t, r, i) {
  const s = [];
  if (Cy(n, e))
    s.push(Qd(n, gu(e) && e.default || e, t && (t.default || t)));
  else {
    if (n == null)
      return s;
    const o = ep(n, e, r), a = o.length, l = i || {};
    for (let u = 0; u < a; u++) {
      const c = o[u], h = typeof t?.delay == "function" ? { ...t, delay: t.delay(u, a) } : t;
      c instanceof Element ? s.push(...hy(c, e, h, void 0, l)) : s.push(...z_(N_(c) ?? dy, c, e, h, void 0, l));
    }
    i || l.animation?.start();
  }
  return s;
}
function Dy(n, e, t, r) {
  const i = [], s = n.map((u) => {
    if (Array.isArray(u) && typeof u[0] == "function") {
      const c = u[0], h = Ro(0);
      return h.on("change", c), u.length === 1 ? [h, [0, 1]] : u.length === 2 ? [h, [0, 1], u[1]] : [h, u[1], u[2]];
    }
    return u;
  }), o = Ty(s, e, t, { spring: ds }, r), a = e?.reduceMotion ?? e?.defaultTransition?.reduceMotion, l = {};
  return o.forEach(({ keyframes: u, transition: c }, h) => {
    i.push(...np(h, u, {
      ...c,
      reduceMotion: a
    }, void 0, l));
  }), l.animation?.start(), i;
}
let Jc = 0;
function Vr({ repeat: n = 0, repeatDelay: e = 0, repeatType: t = "loop", delay: r = 0 }, i, s, o) {
  const a = i + e, l = o === void 0;
  if (l) {
    const u = Math.max(0, s - r);
    o = a && u > 0 ? Math.min(n, Math.ceil(u / a - 1e-9) - 1) : 0, s = Math.min(u - o * a, i);
  }
  return t !== "loop" && o % 2 && (s = i - s), [o, l ? s : r + o * a + s];
}
function Py(n, e) {
  const t = [...n], r = typeof t[0] == "function" ? Math.max(1, t.length - 1) : 2;
  return t[r] = { ...t[r], at: e }, t;
}
const Qc = (n, e) => e === void 0 ? n : { name: n, at: e };
function ef(n) {
  n.pause(), n.time = 0, n.stop();
}
class ri {
  /**
   * `animations` are already running animations of `items`, as
   * animate() makes them. The timeline plays these until it's first
   * changed, so it costs nothing over the animations themselves until
   * then.
   */
  constructor(e = [], t = {}, r) {
    this.options = t, this.entries = [], this.repeatIndex = 0, this.prevTime = 0, this.markers = [], this.labels = /* @__PURE__ */ new Map(), this.totalDuration = 0, this.isDirty = !1, this.isDone = !1, this.isRebuilding = !1, this.playbackSpeed = 1, this.motionScope = mr.current, this.isKilled = !1, this.isWrapped = !1, this.stop = () => {
      this.flush(), this.group?.stop();
    }, au(), this.isPaused = t.autoplay === !1, this.newFinished(), e.forEach((i) => this.add(i)), r ? (this.isDirty = !1, this.isWrapped = !0, this.group = new ac(r), this.watch()) : (this.invalidate(), this.flush());
  }
  /**
   * Add a segment, label or timeline. `at` overrides any `at` already
   * on the segment. The item itself is the handle for `move()` and
   * `remove()`.
   */
  add(e, t) {
    return e instanceof ri && e.adopt(this), this.push({ item: e, at: t });
  }
  /**
   * Fire a callback when the playhead crosses `at`, in either direction.
   * It receives the direction: 1 forwards, -1 backwards.
   */
  call(e, t) {
    return this.push({
      item: e,
      at: t,
      marker: { name: "_m" + Jc++, time: 0, callback: e }
    });
  }
  /**
   * Pause when the playhead reaches `at`.
   */
  addPause(e, t) {
    return this.push({
      item: t || {},
      at: e,
      marker: { name: "_m" + Jc++, time: 0, callback: t, pause: !0 }
    });
  }
  /**
   * Change where an item starts.
   */
  move(e, t) {
    return this.entries.forEach((r) => {
      r.item === e && (r.at = t);
    }), this.invalidate();
  }
  /**
   * Remove a segment, label, callback or timeline.
   */
  remove(e) {
    return e instanceof ri && (e.parent = void 0), this.entries = this.entries.filter((t) => t.item !== e), this.invalidate();
  }
  clear() {
    return this.entries = [], this.invalidate();
  }
  /**
   * The time of a label in seconds, or `undefined` if there's no label
   * with this name.
   */
  getLabelTime(e) {
    return this.flush(), this.labels.get(e);
  }
  /**
   * Jump to a time in seconds or a label.
   */
  seek(e) {
    return this.time = this.resolve(e), this;
  }
  /**
   * Play forwards or backwards to a time or label, then pause there.
   */
  playTo(e) {
    const t = this.resolve(e), r = this.iterationDuration, i = this.time, [s] = Vr(this.options, r, i), o = Vr(this.options, r, t, s)[1], a = Math.abs(this.speed);
    return this.speed = o < i ? -a : a, this.stopAt = t, this.clock || this.invalidate(), this.play(), this;
  }
  reverse() {
    return this.speed = -this.speed, this.play(), this;
  }
  get progress() {
    return this.duration ? this.time / this.duration : 0;
  }
  set progress(e) {
    this.time = e * this.duration;
  }
  get time() {
    return this.active()?.time ?? 0;
  }
  set time(e) {
    this.flush(), this.prevTime = e, this.group && (this.group.time = e), this.repeatIndex = this.currentRepeat();
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(e) {
    this.playbackSpeed = e, this.group && (this.group.speed = e);
  }
  get duration() {
    return this.flush(), this.isWrapped ? this.group.duration : this.totalDuration;
  }
  get iterationDuration() {
    return this.flush(), this.isWrapped ? this.group.iterationDuration : this.totalDuration;
  }
  get state() {
    return this.active()?.state ?? "idle";
  }
  get startTime() {
    return this.active()?.startTime ?? null;
  }
  play() {
    this.flush(), this.isPaused = !1, this.group?.play(), this.isDone && (this.newFinished(), this.watch());
  }
  pause() {
    this.flush(), this.isPaused = !0, this.group?.pause();
  }
  cancel() {
    this.flush(), this.group?.cancel();
  }
  complete() {
    this.flush(), this.group?.complete();
  }
  attachTimeline(e) {
    return Nm(), this.flush(), this.scrollTimeline = e, this.detachScroll = this.group?.attachTimeline(e), () => {
      this.scrollTimeline = void 0, this.detachScroll?.();
    };
  }
  then(e, t) {
    return this.finished.then(e, t);
  }
  /**
   * The current animations, if any are running. Skipped animations
   * (skipAnimations, reduced motion) can leave the group empty.
   */
  active() {
    return this.flush(), this.group?.animations.length ? this.group : void 0;
  }
  push(e) {
    return this.entries.push(e), this.invalidate();
  }
  /**
   * Schedule a rebuild. A nested timeline passes changes up, as it's
   * built as part of its parent.
   */
  invalidate() {
    return this.parent ? this.parent.invalidate() : this.isDirty || (this.isDirty = !0, queueMicrotask(() => this.flush())), this;
  }
  /**
   * Apply pending changes now, so reads straight after a change
   * reflect it.
   */
  flush() {
    this.isDirty && !this.parent && !this.isKilled && this.build();
  }
  adopt(e) {
    this.group && (ef(this.group), this.group = void 0), this.isDirty = !1, this.parent = e;
  }
  build() {
    const e = this.isWrapped ? this.group.iterationDuration : this.totalDuration;
    this.isDirty = !1, this.isWrapped = !1;
    const t = this.group;
    let r = 0;
    t && (this.isRebuilding = !0, this.scrollTimeline ? (this.detachScroll?.(), t.cancel()) : (r = t.animations.length ? t.time : 0, ef(t)), this.isRebuilding = !1);
    const { defaultTransition: i, onComplete: s, onUpdate: o, onRepeat: a, onReverseComplete: l, autoplay: u, scope: c, ...h } = this.options, d = {};
    c?.reduceMotion !== void 0 && (d.reduceMotion = c.reduceMotion), c?.skipAnimations !== void 0 && (d.skipAnimations = c.skipAnimations), Object.assign(d, h);
    const f = /* @__PURE__ */ new Map(), g = {}, p = mr.current;
    mr.current = this.motionScope;
    let m;
    try {
      m = Dy(this.toSequence(f), { defaultTransition: i, ...d }, c, g);
    } finally {
      mr.current = p;
    }
    const x = g.labels;
    let T = d.duration ?? g.duration;
    const w = g.duration ? T / g.duration : 1;
    if (x.forEach((S, R) => x.set(R, S * w)), this.markers = [], f.forEach((S, R) => {
      S.time = x.get(R), x.delete(R), T = Math.max(T, S.time), this.markers.push(S);
    }), this.markers.sort((S, R) => S.time - R.time), this.labels = x, this.totalDuration = T, this.clock = this.clockAnimation = void 0, this.markers.length || this.stopAt !== void 0 || o || a) {
      const S = this.clock = Ro(0);
      S.on("change", (R) => S === this.clock && this.onClock(R)), m.unshift(this.clockAnimation = Qd(S, [0, T], {
        ...d,
        duration: T,
        ease: "linear"
      }));
    }
    const v = this.group = new ac(m), { delay: b = 0, repeat: D = 0, repeatDelay: _ = 0 } = this.options, [M, A] = Vr(this.options, e, r);
    r > b && (r = Vr(this.options, T, Math.min(A, T), M)[1]), this.isDone && r < b + (D + 1) * (T + _) - _ && this.newFinished(), this.scrollTimeline ? this.detachScroll = v.attachTimeline(this.scrollTimeline) : (v.speed = this.playbackSpeed, this.isPaused && v.pause(), r && (v.time = r)), this.repeatIndex = this.currentRepeat(), this.prevTime = r || -1, this.watch();
  }
  toSequence(e) {
    return this.entries.map(({ item: t, at: r, marker: i }) => i ? (e.set(i.name, i), Qc(i.name, r)) : t instanceof ri ? { sequence: t.toSequence(e), at: r } : typeof t == "string" ? Qc(t, r) : r === void 0 ? t : Array.isArray(t) ? Py(t, r) : { ...t, at: r });
  }
  resolve(e) {
    return this.flush(), typeof e == "number" ? e : tp(e, this.labels) ?? this.time;
  }
  /**
   * The repeat the clock is in, from its time across all repeats.
   */
  currentRepeat() {
    return Vr(this.options, this.totalDuration, this.clockAnimation?.time ?? 0)[0];
  }
  onClock(e) {
    let t = this.prevTime;
    if (this.prevTime = e, this.isRebuilding)
      return;
    const { onUpdate: r, onRepeat: i, repeatType: s = "loop" } = this.options;
    r?.(e);
    const o = this.currentRepeat(), a = o > this.repeatIndex ? 1 : -1;
    for (; o !== this.repeatIndex; ) {
      const l = this.speed > 0 == (s === "loop" || !(this.repeatIndex % 2)), u = l ? this.totalDuration : 0;
      if (this.cross(t, u))
        return;
      this.repeatIndex += a, i?.(), t = s === "loop" ? l ? -1 : 1 / 0 : u;
    }
    this.cross(t, e);
  }
  /**
   * Fire markers between two playhead times. Returns `true` if it
   * paused.
   */
  cross(e, t) {
    if (e === t)
      return;
    const r = t > e, i = (o) => r ? o > e && o <= t : o < e && o >= t;
    this.stopAt !== void 0 && i(this.stopAt) && (t = this.stopAt);
    const s = r ? this.markers : [...this.markers].reverse();
    for (const o of s)
      if (i(o.time) && (o.callback?.(r ? 1 : -1), o.pause))
        return this.pauseAt(o.time);
    if (this.stopAt !== void 0 && i(this.stopAt))
      return this.pauseAt(this.stopAt), this.stopAt = void 0, !0;
  }
  /**
   * Pause at a playhead position in the current repeat.
   */
  pauseAt(e) {
    return this.pause(), this.time = Vr(this.options, this.totalDuration, e, this.repeatIndex)[1], !0;
  }
  watch() {
    const e = this.group;
    e.finished.then(() => {
      if (e !== this.group || this.isDone)
        return;
      this.isDone = !0;
      const { onComplete: t, onReverseComplete: r } = this.options, i = this.speed < 0 && r || t, s = this.resolveFinished;
      i?.(), s();
    });
  }
  newFinished() {
    this.isDone = !1, this.finished = new Promise((r) => {
      this.resolveFinished = r;
    });
    const { scope: e } = this.options, t = this.motionScope?.add(() => {
      this.isKilled = !0, this.stop();
    });
    e?.animations.push(this), this.finished.then(() => {
      t?.(), e && Ao(e.animations, this);
    });
  }
}
function Ey(n) {
  return Array.isArray(n) && n.some((e) => Array.isArray(e) || e?.sequence);
}
function ky(n = {}) {
  const { scope: e, reduceMotion: t, skipAnimations: r } = n;
  function i(s, o, a) {
    const l = mr.current?.transition, u = {};
    t !== void 0 && (u.reduceMotion = t), r !== void 0 && (u.skipAnimations = r);
    let c;
    if (Ey(s)) {
      const h = {
        ...u,
        ...o,
        scope: e
      };
      l && (h.defaultTransition = {
        ...l,
        ...h.defaultTransition
      }), h.reduceMotion = o?.reduceMotion ?? h.defaultTransition?.reduceMotion ?? t, c = new ri(s, h);
    } else {
      const { onComplete: h, ...d } = a || {}, f = {
        ...u,
        ...l,
        ...d
      }, { onUpdate: g } = d, p = typeof s == "number" || typeof s == "string" && (typeof o == "string" || Array.isArray(o)) ? [
        g || (() => {
        }),
        Array.isArray(o) ? o : [s, o],
        { ...f, onUpdate: void 0 }
      ] : [s, o, f];
      c = new ri([p], { ...u, onComplete: h, scope: e }, np(s, o, f, e));
    }
    return c;
  }
  return i;
}
const vo = /* @__PURE__ */ Object.assign(
  /* @__PURE__ */ ky(),
  {
    /**
     * Register an effect so `animate()` can animate the subjects it
     * claims, for instance `animate.addEffect(threeEffect)`. The most
     * recently added effect is tested first. DOM elements are always
     * animated directly.
     */
    addEffect: L_,
    removeEffect: Gd
  }
);
kt.registerPlugin(ue, Ll);
const bn = document.documentElement, rp = matchMedia("(prefers-reduced-motion: reduce)"), Oy = matchMedia("(hover: hover) and (pointer: fine)"), tt = window.__echoFx = {
  reduced: rp.matches,
  hero: !1,
  // a hero slot is on screen right now
  intro: 0,
  // 0 -> 1 when the hero scene first arrives
  scroll: 0,
  // 0 -> 1 while the hero scrolls out
  px: 0,
  py: 0,
  // pointer, -1..1
  dark: !1
}, Ry = {
  web: ".ee-pick, .ee-cafcard, .cafcard, .ec-card, .ec-tile, .ec-step, .featured-dish, .role-card, .ee-band, .item, .tile, .card, .livegrid > *, .ee-pagehead",
  admin: ".cc-stat, .oh-stat, .oh-graph, .od-card, .pf-card, .wz-section, .card, .tile",
  shop: ".card, .tile, .kpi"
}, ip = ".ee-hero .ee-display", Fy = ".ee-hero .ee-eyebrow, .ee-hero .ee-lede, .ee-hero .ee-facts, .ee-hero-copy > p", Mr = "power3.out";
let bo = "web", ci = [], tf = null, ll = /* @__PURE__ */ new Set();
const ul = /* @__PURE__ */ new Set();
let ha = "", nf = !1;
const Iy = () => `${location.pathname}${location.hash}`, rf = (n) => `${n.className}|${(n.textContent || "").trim().slice(0, 48)}`, Ly = (n, e) => n.filter((t) => !t.parentElement?.closest(e));
function sp() {
  for (const n of ci) n.kill();
  ci = [];
}
const Rs = (n) => {
  for (const e of n)
    e.classList.remove("fx-rv"), kt.set(e, { clearProps: "transform,opacity,visibility" });
};
function Ny(n) {
  const e = Ry[bo];
  if (!e || tt.reduced) return;
  const t = Ly([...document.querySelectorAll(e)], e).filter((o) => !ll.has(rf(o))).slice(0, 80);
  if (!t.length) return;
  for (const o of t) ll.add(rf(o));
  const r = innerHeight * 0.95, i = [], s = [];
  for (const o of t) (o.getBoundingClientRect().top < r ? i : s).push(o);
  if (i.length && !(n && bo === "web")) {
    for (const o of i) o.classList.add("fx-rv");
    n ? kt.fromTo(i, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: Mr, stagger: 0.03, onComplete: () => Rs(i) }) : kt.fromTo(i, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.28, ease: "power1.out", onComplete: () => Rs(i) });
  }
  if (!(!s.length || innerWidth < 768)) {
    for (const o of s) o.classList.add("fx-rv");
    kt.set(s, { autoAlpha: 0, y: 16 }), ci.push(...ue.batch(s, {
      start: "top 96%",
      once: !0,
      onEnter: (o) => kt.to(o, { autoAlpha: 1, y: 0, duration: 0.6, ease: Mr, stagger: 0.05, overwrite: !0, onComplete: () => Rs(o) })
    })), setTimeout(() => {
      const o = s.filter((a) => a.isConnected && a.classList.contains("fx-rv") && a.getBoundingClientRect().top < innerHeight);
      o.length && kt.to(o, { autoAlpha: 1, y: 0, duration: 0.4, ease: Mr, onComplete: () => Rs(o) });
    }, 2500), n && ue.refresh();
  }
}
const sf = 460;
let of = 0;
function Vy(n) {
  if (bo !== "web" || tt.reduced) return;
  const e = performance.now();
  n && (of = e);
  const t = e - of, r = document.querySelector(".site-main > .screen");
  if (!r || r.dataset.fxPage || t >= sf) return;
  r.dataset.fxPage = "1";
  const i = r.animate(
    [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }],
    { duration: sf, easing: "cubic-bezier(.32,.72,0,1)", fill: "backwards" }
  );
  i.currentTime = t;
}
function zy() {
  if (!tt.reduced)
    for (const n of document.querySelectorAll(".cc-stat-value, .oh-stat-value, .kpi-value")) {
      if (n.dataset.fx || n.children.length) continue;
      n.dataset.fx = "1";
      const e = n.textContent.trim().match(/^(\D*?)(\d[\d,]*(?:\.\d+)?)(\D*)$/);
      if (!e) continue;
      const t = parseFloat(e[2].replace(/,/g, "")), r = `${n.closest(".cc-stat, .oh-stat, .kpi")?.querySelector('[class*="label"]')?.textContent || ""}|${n.textContent.trim()}`;
      if (!isFinite(t) || t === 0 || ul.has(r)) continue;
      ul.add(r);
      const i = (e[2].split(".")[1] || "").length, s = e[2].includes(","), o = { v: 0 }, a = (l) => s ? l.toLocaleString("en-IN", { minimumFractionDigits: i, maximumFractionDigits: i }) : l.toFixed(i);
      kt.to(o, {
        v: t,
        duration: 0.65,
        ease: "power3.out",
        delay: 0.08,
        onUpdate() {
          n.isConnected && (n.textContent = `${e[1]}${a(o.v)}${e[3]}`);
        },
        onComplete() {
          n.isConnected && (n.textContent = `${e[1]}${a(t)}${e[3]}`);
        }
      });
    }
}
function af() {
  if (tt.reduced) return;
  const n = document.querySelector(ip);
  if (n && !n.dataset.fx) {
    n.dataset.fx = "1";
    try {
      const t = new Ll(n, { type: "words", wordsClass: "fx-w" });
      kt.from(t.words, { yPercent: 35, opacity: 0, duration: 0.8, ease: Mr, stagger: 0.045, delay: 0.08 });
    } catch {
    }
  }
  const e = [...document.querySelectorAll(Fy)].filter((t) => !t.dataset.fx);
  if (e.length) {
    for (const t of e) t.dataset.fx = "1";
    kt.from(e, { y: 12, opacity: 0, duration: 0.6, ease: Mr, stagger: 0.06, delay: 0.28, clearProps: "transform,opacity" });
  }
}
function By() {
  const n = document.querySelector(".ee-hero-art");
  if (tt.hero = !!n, bn.classList.toggle("fx-hero", tt.hero), !n) {
    bn.style.setProperty("--hero-p", "0");
    return;
  }
  if (!n.dataset.fx && !tt.reduced) {
    n.dataset.fx = "1";
    const e = n.querySelector(".ee-plate"), t = n.querySelector(".ee-plate-sm");
    e && kt.from(e, { y: 24, scale: 0.96, opacity: 0, duration: 1, ease: Mr, delay: 0.15, clearProps: "transform,opacity" }), t && kt.from(t, { y: 32, scale: 0.94, opacity: 0, duration: 1, ease: Mr, delay: 0.27, clearProps: "transform,opacity" });
  }
  ci.push(ue.create({
    trigger: n,
    start: "top top",
    end: "bottom top",
    onUpdate: (e) => bn.style.setProperty("--hero-p", e.progress.toFixed(3))
  }));
}
function Wy() {
  const n = document.querySelector(".site-cartbtn .count"), e = n ? n.textContent.trim() : "";
  e && e !== ha && ha !== "" && !tt.reduced && vo(n, { scale: [1, 1.28, 1] }, { duration: 0.42, ease: [0.32, 0.72, 0, 1] }), ha = e;
}
function Yy() {
  if (!tt.reduced)
    for (const n of document.querySelectorAll(".sheet:not(.still), .modal:not(.still)")) {
      if (n.dataset.fx) continue;
      n.dataset.fx = "1";
      const e = n.classList.contains("sheet") && innerWidth < 1024;
      vo(
        n,
        e ? { y: [42, 0], opacity: [0, 1] } : { y: [10, 0], scale: [0.985, 1], opacity: [0, 1] },
        { type: "spring", stiffness: e ? 420 : 520, damping: e ? 38 : 42 }
      );
    }
}
function $y() {
  if (nf) return;
  nf = !0;
  let n = !1, e = 0;
  const t = () => {
    e = 0;
    const r = scrollY > 6;
    r !== n && (n = r, bn.classList.toggle("fx-scrolled", r));
  };
  addEventListener("scroll", () => {
    e || (e = requestAnimationFrame(t));
  }, { passive: !0 }), t();
}
function Xy() {
  let n = 0, e = null;
  const t = () => {
    n = 0, !(!e || !tt.hero || !Oy.matches || tt.reduced) && (tt.px = e.clientX / innerWidth * 2 - 1, tt.py = e.clientY / innerHeight * 2 - 1, bn.style.setProperty("--fx-px", tt.px.toFixed(3)), bn.style.setProperty("--fx-py", tt.py.toFixed(3)));
  };
  addEventListener("pointermove", (r) => {
    e = r, n || (n = requestAnimationFrame(t));
  }, { passive: !0 });
}
const Uy = ".btn, .chip, .cafcard, .ee-cafcard, .ee-pick, .featured-dish, .ec-card, .item, .tile, .role-card, .bottomnav button, .qty button, .site-cartbtn, .railbtn, .cc-navbtn, .cc-stat";
function qy() {
  let n = null;
  const e = () => {
    n && (n.isConnected && vo(n, { "--press": 1 }, { type: "spring", stiffness: 420, damping: 34 }), n = null);
  };
  addEventListener("pointerdown", (t) => {
    if (tt.reduced || !(t.target instanceof Element)) return;
    const r = t.target.closest(Uy);
    !r || r.disabled || (n = r, vo(
      r,
      { "--press": r.matches(".cafcard, .ee-cafcard, .ee-pick, .featured-dish, .ec-card, .cc-stat") ? 0.985 : 0.97 },
      { type: "spring", stiffness: 620, damping: 38 }
    ));
  }, { passive: !0 }), addEventListener("pointerup", e, { passive: !0 }), addEventListener("pointercancel", e, { passive: !0 }), addEventListener("pointerleave", e, { passive: !0 });
}
function Ky() {
  const n = bn.dataset.theme;
  tt.dark = n ? n === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
}
function lf() {
  const n = Iy(), e = n !== tf;
  e ? (sp(), ll = /* @__PURE__ */ new Set(), ul.clear(), tf = n) : ci = ci.filter((t) => {
    const r = !t.trigger || t.trigger.isConnected;
    return r || t.kill(), r;
  }), Ky(), Vy(e), By(), Ny(e), e ? af() : document.querySelector(ip)?.dataset.fx || af(), Wy(), Yy(), zy();
}
function uf(n = "web") {
  if (uf.done) return;
  uf.done = !0, bo = n, bn.classList.add("fx", `fx-${n}`), bn.classList.toggle("fx-calm", tt.reduced), rp.addEventListener("change", (i) => {
    tt.reduced = i.matches, bn.classList.toggle("fx-calm", i.matches), i.matches && (sp(), kt.set(".fx-rv", { clearProps: "all" }), document.querySelectorAll(".fx-rv").forEach((s) => s.classList.remove("fx-rv")));
  });
  const e = document.getElementById("app") || document.body;
  let t = !1;
  const r = () => {
    t = !1;
    try {
      lf();
    } catch (i) {
      console.warn("[echo-fx]", i);
    }
  };
  new MutationObserver(() => {
    t || (t = !0, queueMicrotask(r));
  }).observe(e, { childList: !0 }), addEventListener("hashchange", () => {
    t || (t = !0, queueMicrotask(r));
  }), $y(), Xy(), qy(), lf();
}
export {
  uf as boot
};
