const data = [
  {
    year: 2000,
    countries: [
      { name: "USA", value: 30 },
      { name: "China", value: 20 },
      { name: "India", value: 10 },
      { name: "Germany", value: 25 },
      { name: "UK", value: 15 },
      { name: "France", value: 12 },
    ],
  },
  {
    year: 2001,
    countries: [
      { name: "USA", value: 35 },
      { name: "China", value: 30 },
      { name: "India", value: 15 },
      { name: "Germany", value: 28 },
      { name: "UK", value: 20 },
      { name: "France", value: 14 },
    ],
  },
  {
    year: 2002,
    countries: [
      { name: "USA", value: 40 },
      { name: "China", value: 38 },
      { name: "India", value: 22 },
      { name: "Germany", value: 30 },
      { name: "UK", value: 25 },
      { name: "France", value: 18 },
    ],
  },
  {
    year: 2003,
    countries: [
      { name: "USA", value: 45 },
      { name: "China", value: 50 },
      { name: "India", value: 30 },
      { name: "Germany", value: 33 },
      { name: "UK", value: 27 },
      { name: "France", value: 22 },
    ],
  },
  {
    year: 2004,
    countries: [
      { name: "USA", value: 50 },
      { name: "China", value: 60 },
      { name: "India", value: 40 },
      { name: "Germany", value: 37 },
      { name: "UK", value: 30 },
      { name: "France", value: 26 },
    ],
  },
  {
    year: 2005,
    countries: [
      { name: "USA", value: 55 },
      { name: "China", value: 70 },
      { name: "India", value: 50 },
      { name: "Germany", value: 40 },
      { name: "UK", value: 33 },
      { name: "France", value: 30 },
    ],
  },
  {
    year: 2006,
    countries: [
      { name: "USA", value: 60 },
      { name: "China", value: 85 },
      { name: "India", value: 65 },
      { name: "Germany", value: 45 },
      { name: "UK", value: 37 },
      { name: "France", value: 35 },
    ],
  },
  {
    year: 2007,
    countries: [
      { name: "USA", value: 65 },
      { name: "China", value: 100 },
      { name: "India", value: 80 },
      { name: "Germany", value: 50 },
      { name: "UK", value: 40 },
      { name: "France", value: 38 },
    ],
  },
];

const flagUrls = {
  USA: "https://www.worldometers.info//img/flags/small/tn_af-flag.gif",
  China: "https://www.worldometers.info//img/flags/small/tn_al-flag.gif",
  India: "https://www.worldometers.info//img/flags/small/tn_ag-flag.gif",
  Germany: "https://www.worldometers.info//img/flags/small/tn_an-flag.gif",
  UK: "https://www.worldometers.info//img/flags/small/tn_ao-flag.gif",
  France: "https://www.worldometers.info//img/flags/small/tn_ac-flag.gif",
};

const svg = d3.select("#chart"),
  width = +svg.attr("width"),
  height = +svg.attr("height"),
  margin = { top: 40, right: 150, bottom: 40, left: 100 },
  chartWidth = width - margin.left - margin.right,
  chartHeight = height - margin.top - margin.bottom;

const g = svg
  .append("g")
  .attr("transform", `translate(${margin.left},${margin.top})`);

const x = d3.scaleLinear().range([0, chartWidth]);
const y = d3.scaleBand().range([0, chartHeight]).padding(0.3);
const color = d3.scaleOrdinal(d3.schemeCategory10);
const categoryColors = new Map();

const xAxis = g.append("g").attr("transform", `translate(0,${chartHeight})`);
const yAxis = g.append("g");

const yearText = svg
  .append("text")
  .attr("class", "year-text")
  .attr("x", width - 100)
  .attr("y", height - 20);

let yearIndex = 0;

function update(data) {
  const yearData = data[yearIndex];
  yearData.countries.sort((a, b) => b.value - a.value);

  x.domain([0, d3.max(yearData.countries, (d) => d.value)]);
  y.domain(yearData.countries.map((d) => d.name));

  xAxis.transition().duration(1000).call(d3.axisBottom(x));
  yAxis.transition().duration(1000).call(d3.axisLeft(y));

  yearData.countries.forEach((d) => {
    if (!categoryColors.has(d.name)) {
      categoryColors.set(d.name, color(d.name));
    }
  });

  const bars = g.selectAll(".bar").data(yearData.countries, (d) => d.name);

  bars
    .enter()
    .append("rect")
    .attr("class", "bar")
    .attr("y", (d) => y(d.name))
    .attr("height", y.bandwidth())
    .attr("x", 0)
    .attr("width", 0)
    .merge(bars)
    .transition()
    .duration(1000)
    .attr("y", (d) => y(d.name))
    .attr("width", (d) => x(d.value))
    .style("fill", (d) => categoryColors.get(d.name));

  bars.exit().remove();

  const labels = g.selectAll(".label").data(yearData.countries, (d) => d.name);

  labels
    .enter()
    .append("text")
    .attr("class", "label")
    .merge(labels)
    .transition()
    .duration(1000)
    .attr("x", (d) => x(d.value) + 35)
    .attr("y", (d) => y(d.name) + y.bandwidth() / 2)
    .attr("dy", "0.35em")
    .tween("text", function (d) {
      const that = d3.select(this);
      const i = d3.interpolateNumber(that.text() || 0, d.value);
      return function (t) {
        that.text(Math.round(i(t))); // Smoothly transition numbers
      };
    });

  labels.exit().remove();

  const flags = g.selectAll(".flag").data(yearData.countries, (d) => d.name);

  flags
    .enter()
    .append("image")
    .attr("class", "flag")
    .merge(flags)
    .transition()
    .duration(1000)
    .attr("x", (d) => x(d.value) + 5)
    .attr("y", (d) => y(d.name))
    .attr("width", 20)
    .attr("height", y.bandwidth())
    .attr("href", (d) => flagUrls[d.name]);

  flags.exit().remove();

  yearText.text(yearData.year);
}

function startRace() {
  setInterval(() => {
    update(data);
    yearIndex = (yearIndex + 1) % data.length;
  }, 2000);
}

startRace();
