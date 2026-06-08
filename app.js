const data = window.CLIMATE_DATA;

const palette = {
  text: "#f6efe1",
  muted: "#c9bea6",
  grid: "rgba(255, 250, 238, 0.12)",
  green: "#9bcf7d",
  mint: "#6dc5a3",
  copper: "#d7925b",
  gold: "#e7c66b",
  gray: "#8d8778",
  red: "#db6f5f",
};

const nameMap = {
  China: "中国",
  "United States": "美国",
  India: "印度",
  "European Union (27)": "欧盟27国",
  World: "世界",
  Qatar: "卡塔尔",
  "United Arab Emirates": "阿联酋",
  Norway: "挪威",
  France: "法国",
  Brazil: "巴西",
};

function cn(name) {
  return nameMap[name] || name;
}

function axisBase() {
  return {
    axisLine: { lineStyle: { color: palette.grid } },
    axisTick: { lineStyle: { color: palette.grid } },
    axisLabel: { color: palette.muted, fontSize: 11 },
    splitLine: { lineStyle: { color: palette.grid } },
  };
}

function baseOption(unit = "") {
  return {
    animationDuration: 900,
    backgroundColor: "transparent",
    color: [palette.green, palette.gold, palette.mint, palette.copper, palette.red, palette.gray],
    grid: { left: 44, right: 20, top: 34, bottom: 36, containLabel: true },
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(17,16,13,0.94)",
      borderColor: "rgba(255,250,238,0.2)",
      textStyle: { color: palette.text },
      valueFormatter: (value) => (value == null ? "-" : `${Number(value).toLocaleString()}${unit}`),
    },
    legend: {
      top: 0,
      right: 0,
      textStyle: { color: palette.muted },
      itemWidth: 10,
      itemHeight: 10,
    },
    xAxis: { type: "category", ...axisBase() },
    yAxis: { type: "value", ...axisBase() },
  };
}

function lineSeries(name, rows, color, smooth = true) {
  return {
    name: cn(name),
    type: "line",
    smooth,
    showSymbol: false,
    symbolSize: 5,
    lineStyle: { width: 3, color },
    areaStyle: { color: `${color}22` },
    data: rows.map((d) => d[1]),
  };
}

function mountMetrics() {
  document.getElementById("metricStrip").innerHTML = data.metrics
    .map((m) => `<div class="metric"><small>${m.label}</small><b>${m.value}</b><small>${m.note}</small></div>`)
    .join("");
}

function mountTextBlocks() {
  document.getElementById("insights").innerHTML = data.insights
    .map((text, index) => `<article class="action"><b>0${index + 1}</b><p>${text}</p></article>`)
    .join("");
  document.getElementById("sources").innerHTML = data.meta.sources
    .map((s) => `<li><a href="${s.url}" target="_blank" rel="noreferrer">${s.name}</a></li>`)
    .join("");
}

const charts = new Map();

function chart(id, option) {
  const el = document.getElementById(id);
  const instance = echarts.init(el, null, { renderer: "canvas" });
  instance.setOption(option);
  charts.set(id, instance);
}

function renderCharts() {
  chart("tempTrend", {
    ...baseOption("°C"),
    xAxis: { type: "category", data: data.charts.tempTrend.map((d) => d[0]), ...axisBase() },
    yAxis: { type: "value", name: "°C", nameTextStyle: { color: palette.muted }, ...axisBase() },
    series: [lineSeries("全球温度异常", data.charts.tempTrend, palette.gold)],
  });

  chart("hottestYears", {
    ...baseOption("°C"),
    grid: { left: 52, right: 14, top: 20, bottom: 30, containLabel: true },
    xAxis: { type: "value", ...axisBase() },
    yAxis: { type: "category", data: data.charts.hottestYears.map((d) => d.name), ...axisBase() },
    series: [{
      type: "bar",
      data: data.charts.hottestYears.map((d) => d.value),
      itemStyle: { color: palette.copper, borderRadius: [0, 4, 4, 0] },
      label: { show: true, position: "right", color: palette.text, formatter: "{c}°C" },
    }],
  });

  chart("globalCo2Trend", {
    ...baseOption(" Mt"),
    xAxis: { type: "category", data: data.charts.globalCo2Trend.map((d) => d[0]), ...axisBase() },
    yAxis: { type: "value", name: "百万吨", nameTextStyle: { color: palette.muted }, ...axisBase() },
    series: [lineSeries("全球 CO2", data.charts.globalCo2Trend, palette.red)],
  });

  chart("topEmitters", {
    ...baseOption(" Mt"),
    grid: { left: 96, right: 16, top: 20, bottom: 28, containLabel: true },
    xAxis: { type: "value", ...axisBase() },
    yAxis: { type: "category", data: data.charts.topEmitters.map((d) => cn(d.name)).reverse(), ...axisBase() },
    series: [{
      type: "bar",
      data: data.charts.topEmitters.map((d) => d.value).reverse(),
      itemStyle: { color: palette.gold, borderRadius: [0, 4, 4, 0] },
    }],
  });

  chart("perCapita", {
    ...baseOption(" t"),
    grid: { left: 88, right: 18, top: 20, bottom: 30, containLabel: true },
    xAxis: { type: "value", ...axisBase() },
    yAxis: { type: "category", data: data.charts.perCapita.map((d) => cn(d.name)).reverse(), ...axisBase() },
    series: [{
      type: "bar",
      data: data.charts.perCapita.map((d) => d.value).reverse(),
      itemStyle: { color: palette.mint, borderRadius: [0, 4, 4, 0] },
      label: { show: true, position: "right", color: palette.text, formatter: "{c}t" },
    }],
  });

  chart("chinaCo2Trend", {
    ...baseOption(" Mt"),
    xAxis: { type: "category", data: data.charts.chinaCo2Trend.map((d) => d[0]), ...axisBase() },
    yAxis: { type: "value", name: "百万吨", nameTextStyle: { color: palette.muted }, ...axisBase() },
    series: [lineSeries("中国 CO2", data.charts.chinaCo2Trend, palette.gold)],
  });

  const fuel = data.charts.chinaFuel;
  chart("chinaFuel", {
    ...baseOption(" Mt"),
    xAxis: { type: "category", data: fuel.years, ...axisBase() },
    yAxis: { type: "value", ...axisBase() },
    series: [
      ["煤炭", fuel.coal, palette.gray],
      ["石油", fuel.oil, palette.copper],
      ["天然气", fuel.gas, palette.mint],
      ["水泥", fuel.cement, palette.gold],
    ].map(([name, values, color]) => ({
      name,
      type: "line",
      stack: "fuel",
      smooth: true,
      showSymbol: false,
      areaStyle: {},
      lineStyle: { width: 1 },
      itemStyle: { color },
      data: values,
    })),
  });

  const share = data.charts.shareGlobal;
  chart("shareGlobal", {
    ...baseOption("%"),
    xAxis: { type: "category", data: share.China.map((d) => d[0]), ...axisBase() },
    yAxis: { type: "value", ...axisBase() },
    series: Object.entries(share).map(([name, rows], i) =>
      lineSeries(name, rows, [palette.gold, palette.red, palette.mint, palette.green][i], false)
    ),
  });

  const intensity = data.charts.co2PerGdp;
  chart("co2PerGdp", {
    ...baseOption(" kg/$"),
    xAxis: { type: "category", data: intensity.World.map((d) => d[0]), ...axisBase() },
    yAxis: { type: "value", ...axisBase() },
    series: Object.entries(intensity).map(([name, rows], i) =>
      lineSeries(name, rows, [palette.gold, palette.red, palette.mint, palette.green, palette.gray][i], false)
    ),
  });

  const renew = data.charts.renewableShare;
  chart("renewableShare", {
    ...baseOption("%"),
    xAxis: { type: "category", data: renew.China.map((d) => d[0]), ...axisBase() },
    yAxis: { type: "value", ...axisBase() },
    series: Object.entries(renew).map(([name, rows], i) =>
      lineSeries(name, rows, [palette.green, palette.gold, palette.red, palette.mint][i], false)
    ),
  });

  const mix = data.charts.chinaElecMix;
  chart("chinaElecMix", {
    ...baseOption("%"),
    xAxis: { type: "category", data: mix.years, ...axisBase() },
    yAxis: { type: "value", ...axisBase() },
    series: [
      ["煤电", mix.coal, palette.gray],
      ["水电", mix.hydro, palette.mint],
      ["风电", mix.wind, palette.green],
      ["太阳能", mix.solar, palette.gold],
      ["核电", mix.nuclear, "#b8a6ff"],
      ["天然气", mix.gas, palette.copper],
    ].map(([name, values, color]) => ({
      name,
      type: "line",
      smooth: true,
      showSymbol: false,
      lineStyle: { width: 2, color },
      data: values,
    })),
  });

  const ws = data.charts.windSolar;
  chart("windSolar", {
    ...baseOption(" TWh"),
    xAxis: { type: "category", data: ws.years, ...axisBase() },
    yAxis: { type: "value", ...axisBase() },
    series: [
      { name: "风电", type: "bar", stack: "ws", data: ws.wind, itemStyle: { color: palette.green } },
      { name: "太阳能", type: "bar", stack: "ws", data: ws.solar, itemStyle: { color: palette.gold } },
    ],
  });

  chart("lowCarbonShare", {
    ...baseOption("%"),
    grid: { left: 92, right: 16, top: 20, bottom: 30, containLabel: true },
    xAxis: { type: "value", ...axisBase() },
    yAxis: { type: "category", data: data.charts.lowCarbonShare.map((d) => cn(d.name)).reverse(), ...axisBase() },
    series: [{
      type: "bar",
      data: data.charts.lowCarbonShare.map((d) => d.value).reverse(),
      itemStyle: { color: palette.green, borderRadius: [0, 4, 4, 0] },
      label: { show: true, position: "right", color: palette.text, formatter: "{c}%" },
    }],
  });

  const world = data.charts.worldEnergyMix;
  chart("worldEnergyMix", {
    ...baseOption("%"),
    xAxis: { type: "category", data: world.years, ...axisBase() },
    yAxis: { type: "value", ...axisBase() },
    series: [
      { name: "化石能源", type: "line", smooth: true, showSymbol: false, data: world.fossil, lineStyle: { width: 3, color: palette.red } },
      { name: "可再生能源", type: "line", smooth: true, showSymbol: false, data: world.renewables, lineStyle: { width: 3, color: palette.green } },
      { name: "核能", type: "line", smooth: true, showSymbol: false, data: world.nuclear, lineStyle: { width: 3, color: "#b8a6ff" } },
    ],
  });
}

mountMetrics();
mountTextBlocks();
renderCharts();

window.addEventListener("resize", () => {
  charts.forEach((instance) => instance.resize());
});
