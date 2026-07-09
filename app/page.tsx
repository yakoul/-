import { forecast } from "../lib/travel-data";

const defaultTrip = createDefaultTrip();

export default function Home() {
  return (
    <main className="shell">
      <header className="topbar">
        <strong className="brand">智能旅行中控</strong>
        <div className="statusStrip">
          <span className="chip" data-weather-source>天气待更新</span>
          <span className="chip" data-place-source>等待推荐</span>
          <span className="chip" data-advice-source>规则建议</span>
          <span className="chip badChip" data-client-status>脚本启动中</span>
        </div>
      </header>

      <section className="hero">
        <div>
          <h1 data-hero-title>输入条件，生成真实行程</h1>
          <p data-hero-subtitle>必去景点可留空；系统会从高德推荐里挑选并按天气、距离和预约需求排序。</p>
        </div>
        <div className="heroActions">
          <span className="metric"><strong data-day-count>-</strong> 天</span>
          <span className="metric"><strong data-place-count>-</strong> 推荐</span>
          <span className="metric"><strong data-current-temp>{forecast.current.temperatureC}</strong>° <span data-current-weather>{forecast.current.text}</span></span>
          <button data-clear-trip type="button">重新开始</button>
        </div>
      </section>

      <form className="tripForm" data-trip-form>
        <label>
          目的地
          <input data-trip-field="city" defaultValue={defaultTrip.city} placeholder="例如 北京、上海、杭州" />
        </label>
        <label>
          开始
          <input data-trip-field="startDate" type="date" defaultValue={defaultTrip.startDate} />
        </label>
        <label>
          结束
          <input data-trip-field="endDate" type="date" defaultValue={defaultTrip.endDate} />
        </label>
        <label>
          偏好
          <input data-trip-field="preferences" placeholder="例如 亲子 少走路 室内备选" />
        </label>
        <label>
          必去，可选
          <input data-trip-field="mustVisit" placeholder="最多 5 个，用空格或逗号分隔" />
        </label>
        <button data-generate-trip type="button">生成行程</button>
        <div className="presetRow">
          {["亲子", "少走路", "室内备选", "历史文化", "雨天备用"].map((preset) => (
            <button data-preset={preset} key={preset} type="button">{preset}</button>
          ))}
        </div>
      </form>
      <p className="formError" data-error hidden />

      <section className="workspace">
        <section className="mapColumn">
          <div className="map" data-map aria-label="路线地图">
            <div className="mapEmpty">
              <strong>等待生成路线</strong>
              <span>填写条件后显示高德地图、点位和路线</span>
            </div>
            <div className="river" />
            <div className="route" />
            <div className="mapPanel" data-map-panel>
              <strong>暂无行程</strong>
              <span>生成后显示路线合计</span>
            </div>
          </div>

          <div className="dayBoard">
            <div className="dayTabs" data-day-tabs aria-label="选择日期">
              <button className="activeDayTab" type="button">未生成</button>
            </div>
            <div data-stop-list>
              <div className="emptyState">还没有行程。填完条件后点“生成行程”。</div>
            </div>
          </div>
        </section>

        <aside className="side">
          <section>
            <div className="sectionTitle">
              <h2>智能推荐</h2>
              <button data-refresh-recommendations type="button">换一批</button>
            </div>
            <p data-recommend-note>生成后显示真实地点推荐。</p>
            <div className="recommendList" data-recommend-list>
              <div className="emptyState">暂无推荐。先生成一次。</div>
            </div>
          </section>

          <section>
            <h2>逐小时天气</h2>
            <div className="weather" data-hourly-weather>
              {forecast.hourly.slice(0, 8).map((hour) => (
                <span key={`${hour.time}-${hour.text}`}>{hour.time} {hour.text} {hour.temperatureC}°</span>
              ))}
            </div>
            <div className="dailyWeather" data-daily-weather>
              {forecast.daily.slice(0, 5).map((day) => (
                <span key={day.date}>{day.date.slice(5)} · {day.text} · {day.lowC}-{day.highC}°</span>
              ))}
            </div>
          </section>

          <section>
            <h2>智能建议</h2>
            <article className="advice">
              <h3 data-advice-title>规则建议</h3>
              <p className="sourceLinks" data-advice-status>等待生成</p>
              <p data-advice-summary>填写条件后生成行程，DeepSeek 会在可用时给出解释和调整建议。</p>
              <ul data-advice-list>
                <li>先输入城市和日期；必去景点可以留空，让系统从真实推荐里选。</li>
              </ul>
            </article>
          </section>

          <section>
            <h2>预约辅助</h2>
            <p>只辅助打开官方入口和填写基础信息，登录、实名、验证码、支付都交给用户。</p>
            <div data-booking-list>
              <div className="emptyState">生成行程后显示已适配预约任务。</div>
            </div>
          </section>
        </aside>
      </section>

      <script dangerouslySetInnerHTML={{ __html: pageScript }} />
    </main>
  );
}

function createDefaultTrip() {
  const today = new Date();
  return {
    city: "北京",
    startDate: formatDateInput(today),
    endDate: formatDateInput(addDays(today, 2))
  };
}

function addDays(date: Date, daysToAdd: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + daysToAdd);
  return next;
}

function formatDateInput(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

const pageScript = `
(function () {
  var storageKey = "trip-planner:last-result:v1";
  var state = {
    plan: [],
    places: [],
    selectedDay: 0,
    weather: null,
    weatherSource: "local",
    placeSource: "local",
    recommendPage: 1,
    advice: null,
    adviceStatus: "等待生成",
    tripInput: null
  };
  var bookingTasks = [
    { name: "天安门广场", url: "https://yuyue.tamgw.beijing.gov.cn/" },
    { name: "故宫", url: "https://www.dpm.org.cn/" },
    { name: "八达岭长城", url: "https://www.badaling.cn/" },
    { name: "国家博物馆", url: "https://www.chnmuseum.cn/" }
  ];

  function qs(selector) {
    return document.querySelector(selector);
  }

  function qsa(selector) {
    return Array.prototype.slice.call(document.querySelectorAll(selector));
  }

  function html(value) {
    return String(value || "").replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function read(name) {
    var input = qs('[data-trip-field="' + name + '"]');
    return input ? input.value.trim() : "";
  }

  function splitVisitNames(value) {
    return Array.from(new Set(String(value || "").split(/[ ,，、]+/).map(function (item) {
      return item.trim();
    }).filter(Boolean))).slice(0, 5);
  }

  function mustVisitNames() {
    return splitVisitNames(read("mustVisit"));
  }

  function setMustVisitNames(names) {
    var input = qs('[data-trip-field="mustVisit"]');
    if (input) input.value = splitVisitNames(names.join("，")).join("，");
  }

  function addMustVisit(name) {
    var names = mustVisitNames();
    if (names.some(function (item) { return item === name; })) return true;
    if (names.length >= 5) {
      setError("必去最多 5 个，请先删掉一个再添加。");
      return false;
    }
    names.push(name);
    setMustVisitNames(names);
    return true;
  }

  function setText(selector, value) {
    var node = qs(selector);
    if (node) node.textContent = value;
  }

  function setError(message) {
    var node = qs("[data-error]");
    if (!node) return;
    node.hidden = !message;
    node.textContent = message || "";
  }

  function buildParams() {
    var startDate = read("startDate") || new Date().toISOString().slice(0, 10);
    setMustVisitNames(mustVisitNames());
    return new URLSearchParams({
      city: read("city") || "北京",
      startDate: startDate,
      endDate: read("endDate") || startDate,
      preferences: read("preferences"),
      mustVisit: mustVisitNames().join("，")
    });
  }

  function inputFromParams(params) {
    return {
      city: params.get("city") || "",
      startDate: params.get("startDate") || "",
      endDate: params.get("endDate") || "",
      preferences: params.get("preferences") || "",
      mustVisit: params.get("mustVisit") || ""
    };
  }

  function paramsFromInput(input) {
    input = input || {};
    return new URLSearchParams({
      city: input.city || "北京",
      startDate: input.startDate || "",
      endDate: input.endDate || input.startDate || "",
      preferences: input.preferences || "",
      mustVisit: input.mustVisit || ""
    });
  }

  function writeInputs(input) {
    ["city", "startDate", "endDate", "preferences", "mustVisit"].forEach(function (name) {
      var node = qs('[data-trip-field="' + name + '"]');
      if (node && input && input[name] != null) node.value = input[name];
    });
    syncPresetButtons();
  }

  function syncPresetButtons() {
    var parts = read("preferences").split(/\\s+/).filter(Boolean);
    qsa("[data-preset]").forEach(function (button) {
      var preset = button.getAttribute("data-preset");
      button.classList.toggle("activePreset", parts.indexOf(preset) >= 0);
    });
  }

  function saveState(extra) {
    if (extra) {
      Object.keys(extra).forEach(function (key) {
        state[key] = extra[key];
      });
    }
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        tripInput: state.tripInput || inputFromParams(buildParams()),
        plan: state.plan,
        places: state.places,
        selectedDay: state.selectedDay,
        weather: state.weather,
        weatherSource: state.weatherSource,
        placeSource: state.placeSource,
        recommendPage: state.recommendPage,
        advice: state.advice,
        adviceStatus: state.adviceStatus
      }));
    } catch (error) {}
  }

  function restoreState() {
    try {
      var saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (!saved || !Array.isArray(saved.plan) || !saved.plan.length) return;

      state.tripInput = saved.tripInput || null;
      state.plan = saved.plan || [];
      state.places = saved.places || [];
      state.selectedDay = Math.min(Math.max(Number(saved.selectedDay) || 0, 0), state.plan.length - 1);
      state.weather = saved.weather || null;
      state.weatherSource = saved.weatherSource || "local";
      state.placeSource = saved.placeSource || "local";
      state.recommendPage = saved.recommendPage || 1;
      state.advice = saved.advice || null;
      state.adviceStatus = saved.adviceStatus || "已恢复";

      if (state.tripInput) writeInputs(state.tripInput);
      renderSummary(paramsFromInput(state.tripInput), { plan: state.plan, weather: state.weather, weatherSource: state.weatherSource }, { results: state.places, source: state.placeSource });
      renderDayTabs();
      renderSelectedDay();
      renderPlaces({ results: state.places, source: state.placeSource });
      renderWeather(state.weather);
      renderBookings();
      renderAdvice(state.advice, state.adviceStatus);
    } catch (error) {}
  }

  function clearState() {
    try {
      localStorage.removeItem(storageKey);
    } catch (error) {}
    window.location.reload();
  }

  async function fetchJson(url, timeoutMs) {
    var controller = new AbortController();
    var timeout = setTimeout(function () { controller.abort(); }, timeoutMs || 10000);
    try {
      var response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error("request failed");
      return await response.json();
    } finally {
      clearTimeout(timeout);
    }
  }

  async function generate() {
    var button = qs("[data-generate-trip]");
    var city = read("city");
    if (!city) {
      setError("请先输入目的地");
      return;
    }

    setError("");
    if (button) {
      button.disabled = true;
      button.textContent = "生成中";
    }
    setText("[data-place-source]", "读取推荐");
    setText("[data-weather-source]", "读取天气");
    setText("[data-advice-status]", "正在请求 DeepSeek");

    var params = buildParams();
    try {
      var results = await Promise.allSettled([
        fetchJson("/api/plan/generate?" + params.toString(), 20000),
        fetchJson("/api/places/recommend?" + params.toString(), 20000)
      ]);
      if (results[0].status !== "fulfilled") throw new Error("plan failed");

      var planData = results[0].value;
      var placesData = results[1].status === "fulfilled" ? results[1].value : { results: [], source: "local" };
      state.plan = planData.plan || [];
      state.places = placesData.results || [];
      state.selectedDay = 0;
      state.weather = planData.weather || null;
      state.weatherSource = planData.weatherSource || "local";
      state.placeSource = placesData.source || "local";
      state.recommendPage = 1;
      state.tripInput = inputFromParams(params);
      state.advice = null;
      state.adviceStatus = "正在请求 DeepSeek";

      renderSummary(params, planData, placesData);
      renderDayTabs();
      renderSelectedDay();
      renderPlaces(placesData);
      renderWeather(planData.weather);
      renderBookings();
      saveState();
      loadAdvice(params);
    } catch (error) {
      setError("生成失败，请检查 API 配置或稍后重试");
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = "生成行程";
      }
    }
  }

  async function refreshRecommendations() {
    var button = qs("[data-refresh-recommendations]");
    var params = buildParams();
    var nextPage = (state.recommendPage || 1) + 1;
    params.set("page", String(nextPage));
    if (button) {
      button.disabled = true;
      button.textContent = "刷新中";
    }
    try {
      var placesData = await fetchJson("/api/places/recommend?" + params.toString(), 20000);
      state.places = placesData.results || [];
      state.placeSource = placesData.source || "local";
      state.recommendPage = nextPage;
      state.tripInput = inputFromParams(buildParams());
      renderPlaces(placesData);
      renderSummary(buildParams(), { plan: state.plan, weather: state.weather, weatherSource: state.weatherSource }, placesData);
      saveState();
    } catch (error) {
      setText("[data-recommend-note]", "推荐刷新失败，请稍后重试。");
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = "换一批";
      }
    }
  }

  function renderSummary(params, planData, placesData) {
    var city = params.get("city") || "北京";
    setText("[data-hero-title]", city + " · " + params.get("startDate") + " 至 " + params.get("endDate"));
    setText("[data-hero-subtitle]", params.get("mustVisit") ? "必去：" + params.get("mustVisit") : "已按真实推荐、天气、距离和预约需求生成。");
    setText("[data-day-count]", String((planData.plan || []).length || "-"));
    setText("[data-place-count]", String((placesData.results || []).length || "-"));
    setText("[data-weather-source]", planData.weatherSource === "qweather" ? "实时天气" : "天气兜底");
    setText("[data-place-source]", placesData.source === "amap" ? "高德推荐" : "本地兜底");
  }

  function renderDayTabs() {
    var tabs = qs("[data-day-tabs]");
    if (!tabs) return;
    if (!state.plan.length) {
      tabs.innerHTML = '<button class="activeDayTab" type="button">未生成</button>';
      return;
    }
    tabs.innerHTML = state.plan.map(function (day, index) {
      return '<button class="' + (index === state.selectedDay ? "activeDayTab" : "") + '" data-day-index="' + index + '" type="button">' +
        html(day.day) + '<span>' + html(String(day.date || "").slice(5)) + '</span></button>';
    }).join("");
    qsa("[data-day-index]").forEach(function (button) {
      button.addEventListener("click", function () {
        state.selectedDay = Number(button.getAttribute("data-day-index"));
        renderDayTabs();
        renderSelectedDay();
        saveState();
      });
    });
  }

  function renderSelectedDay() {
    var day = state.plan[state.selectedDay];
    var list = qs("[data-stop-list]");
    if (!list) return;
    if (!day) {
      list.innerHTML = '<div class="emptyState">还没有行程。填完条件后点“生成行程”。</div>';
      renderMap(null);
      return;
    }
    list.innerHTML = '<div class="stopList">' + (day.stops || []).map(function (stop) {
      var attraction = stop.attraction || {};
      return '<article class="stop"><time>' + html(stop.time) + '</time><div><h3>' + html(attraction.name) + '</h3><p>' +
        html(attraction.weatherFit === "indoor" ? "室内优先" : "户外优先") + ' · ' +
        html(((attraction.sources || [])[0] || {}).label || "来源待补") + '</p></div><div class="stopActions"><span>' +
        html(attraction.bookingRequired ? "需预约" : "免预约") + '</span></div></article>';
    }).join("") + '</div>';
    renderMap(day);
  }

  function renderMap(day) {
    var map = qs("[data-map]");
    if (!map || !day || !(day.stops || []).length) {
      if (map) {
        map.classList.remove("staticMapReady");
        map.innerHTML = '<div class="mapEmpty"><strong>等待生成路线</strong><span>填写条件后显示高德地图、点位和路线</span></div><div class="river"></div><div class="route"></div><div class="mapPanel"><strong>暂无行程</strong><span>生成后显示路线合计</span></div>';
      }
      return;
    }

    var points = (day.stops || []).map(function (stop) {
      var c = stop.attraction && stop.attraction.coordinates;
      return c ? { name: stop.attraction.name, lng: c.lng, lat: c.lat } : null;
    }).filter(Boolean);
    var pointText = points.map(function (point) { return point.lng + "," + point.lat; }).join(";");
    var route = day.routeSummary;
    var panel = '<div class="mapPanel"><strong>' + html(day.day) + ' · ' + html(day.date) + '</strong><span>' +
      (route ? html(formatDistance(route.distanceMeters) + " · " + formatDuration(route.durationSeconds) + " · " + (route.source === "amap" ? "高德路线" : "估算路线")) : "路线待计算") +
      '</span><a href="https://www.amap.com/search?query=' + encodeURIComponent(points.map(function (p) { return p.name; }).join(" 到 ")) + '" target="_blank" rel="noreferrer">高德打开</a></div>';
    map.classList.add("staticMapReady");
    map.innerHTML = '<img alt="高德真实地图" class="staticMap" src="/api/map/static?points=' + encodeURIComponent(pointText) + '" />' + panel;
  }

  function renderPlaces(data) {
    var list = qs("[data-recommend-list]");
    if (!list) return;
    setText("[data-recommend-note]", data.source === "amap" ? "来自高德 POI，可点选为必去后重新规划。" : "当前使用本地兜底推荐。");
    if (!state.places.length) {
      list.innerHTML = '<div class="emptyState">暂无推荐。</div>';
      return;
    }
    list.innerHTML = state.places.slice(0, 8).map(function (place, index) {
      var sources = (place.sources || [place.source] || []).slice(0, 3).map(function (source) {
        return '<a href="' + html(source.url) + '" target="_blank" rel="noreferrer">' + html(source.label) + '</a>';
      }).join(" · ");
      return '<article class="placeResult"><div><h3>' + html(place.name) + '</h3><p>' + html(place.address || "暂无地址") + '</p><p class="sourceLinks">' + sources + '</p></div><button type="button" data-place-index="' + index + '">加入必去</button></article>';
    }).join("");
    qsa("[data-place-index]").forEach(function (button) {
      button.addEventListener("click", function () {
        var place = state.places[Number(button.getAttribute("data-place-index"))];
        if (place && addMustVisit(place.name)) return generate();
      });
    });
  }

  function renderWeather(weather) {
    if (!weather) return;
    setText("[data-current-temp]", weather.current && weather.current.temperatureC);
    setText("[data-current-weather]", weather.current && weather.current.text);
    var hourly = qs("[data-hourly-weather]");
    var daily = qs("[data-daily-weather]");
    if (hourly) {
      hourly.innerHTML = (weather.hourly || []).slice(0, 8).map(function (hour) {
        return '<span>' + html(hour.time) + ' ' + html(hour.text) + ' ' + html(hour.temperatureC) + '°</span>';
      }).join("");
    }
    if (daily) {
      daily.innerHTML = (weather.daily || []).slice(0, 5).map(function (day) {
        return '<span>' + html(String(day.date || "").slice(5)) + ' · ' + html(day.text) + ' · ' + html(day.lowC) + '-' + html(day.highC) + '°</span>';
      }).join("");
    }
  }

  function renderAdvice(advice, status) {
    advice = advice || {};
    var isDeepSeek = advice.source === "deepseek";
    setText("[data-advice-source]", isDeepSeek ? "DeepSeek" : "规则建议");
    setText("[data-advice-title]", isDeepSeek ? "DeepSeek 已接入" : "规则建议");
    setText("[data-advice-status]", status || (isDeepSeek ? "DeepSeek 已返回" : "规则建议"));
    setText("[data-advice-summary]", advice.summary || "");
    var list = qs("[data-advice-list]");
    if (list && advice.suggestions && advice.suggestions.length) {
      list.innerHTML = advice.suggestions.map(function (item) { return '<li>' + html(item) + '</li>'; }).join("");
    }
  }

  async function loadAdvice(params) {
    try {
      var data = await fetchJson("/api/llm/advice?" + params.toString(), 8000);
      var advice = data.advice || {};
      setText("[data-advice-source]", advice.source === "deepseek" ? "DeepSeek" : "规则建议");
      setText("[data-advice-title]", advice.source === "deepseek" ? "DeepSeek 已接入" : "规则建议");
      setText("[data-advice-status]", advice.source === "deepseek" ? "DeepSeek 已返回" : data.fallbackReason || "规则建议");
      setText("[data-advice-summary]", advice.summary || "");
      var list = qs("[data-advice-list]");
      if (list) {
        list.innerHTML = (advice.suggestions || []).map(function (item) { return '<li>' + html(item) + '</li>'; }).join("");
      }
      state.advice = advice;
      state.adviceStatus = (qs("[data-advice-status]") || {}).textContent || "已返回";
      saveState();
    } catch (error) {
      setText("[data-advice-status]", "DeepSeek 请求超时");
      setText("[data-advice-summary]", "行程已先生成；模型建议会在接口恢复后显示。");
      state.advice = {
        source: "rule",
        summary: "行程已先生成；模型建议会在接口恢复后显示。",
        suggestions: []
      };
      state.adviceStatus = "DeepSeek 请求超时";
      saveState();
    }
  }

  function renderBookings() {
    var list = qs("[data-booking-list]");
    if (!list) return;
    var names = state.plan.flatMap(function (day) {
      return (day.stops || []).map(function (stop) { return (stop.attraction || {}).name || ""; });
    });
    var matched = bookingTasks.filter(function (task) {
      return names.some(function (name) { return name.indexOf(task.name) >= 0 || task.name.indexOf(name) >= 0; });
    });
    if (!matched.length) {
      list.innerHTML = '<div class="emptyState">当前行程暂无已适配预约任务。</div>';
      return;
    }
    list.innerHTML = matched.map(function (task) {
      return '<article class="bookingTask"><div><h3>' + html(task.name) + '</h3><p>遇到登录、实名、验证码或支付时暂停交给用户。</p></div><span>待执行</span><div class="taskActions"><a href="' + html(task.url) + '" target="_blank" rel="noreferrer">打开入口</a></div></article>';
    }).join("");
  }

  function formatDistance(meters) {
    return meters >= 1000 ? (meters / 1000).toFixed(1) + " km" : meters + " m";
  }

  function formatDuration(seconds) {
    return Math.max(1, Math.round(seconds / 60)) + " 分钟";
  }

  var didInit = false;

  function initPage() {
    if (didInit) return;
    didInit = true;
    setText("[data-client-status]", "前端已激活");
    var client = qs("[data-client-status]");
    if (client) {
      client.classList.remove("badChip");
      client.classList.add("okChip");
    }
    var button = qs("[data-generate-trip]");
    if (button) button.addEventListener("click", generate);
    var clearButton = qs("[data-clear-trip]");
    if (clearButton) clearButton.addEventListener("click", clearState);
    var refreshButton = qs("[data-refresh-recommendations]");
    if (refreshButton) refreshButton.addEventListener("click", refreshRecommendations);
    qsa("[data-preset]").forEach(function (button) {
      button.addEventListener("click", function () {
        var input = qs('[data-trip-field="preferences"]');
        if (!input) return;
        var parts = input.value.split(/\\s+/).filter(Boolean);
        var preset = button.getAttribute("data-preset");
        if (parts.indexOf(preset) >= 0) {
          parts = parts.filter(function (part) { return part !== preset; });
          button.classList.remove("activePreset");
        } else {
          parts.push(preset);
          button.classList.add("activePreset");
        }
        input.value = parts.join(" ");
        syncPresetButtons();
      });
    });
    restoreState();
  }

  if (document.readyState === "interactive" || document.readyState === "complete") {
    initPage();
  } else {
    window.addEventListener("DOMContentLoaded", initPage);
  }
})();
`;
