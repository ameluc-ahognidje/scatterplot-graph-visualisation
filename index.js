
const container = document.querySelector("#root");
const tooltip = document.createElement("div");
tooltip.setAttribute("id", "tooltip");
tooltip.setAttribute("class", "frame");
document.body.appendChild(tooltip);
const dataUrl = "https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/cyclist-data.json";

async function getData(dataBase) {
    try {
        const response = await fetch(dataBase);
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        return result = await response.json();
    } catch (error) {
        console.error("Error type:", error.name);
        console.error("Error message:", error.message);
        console.error("Error stack:", error.stack);
        return null;
    }
}

function timeToSeconds(timeStr) {
    const [minutes, seconds] = timeStr.split(":").map(Number);
    return minutes * 60 + seconds;
}

function secondsToTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

function timeToDate(time) {
    const [minutes, seconds] = time.split(":").map(Number);
    const baseDate = new Date();
    baseDate.setMinutes(minutes);
    baseDate.setSeconds(seconds);
    return baseDate;
}

function dateToTime(date) {
    const minutes = date.getMinutes();
    const seconds = date.getSeconds();
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function createScatterplot(data) {
    const height = 520;
    const margin = {
        "top": 40,
        "right": 40,
        "bottom": 40,
        "left": 40
    };
    const width = 800;

    const x = d3.scaleLinear()
            .domain(d3.extent(data, d => d["Year"]))
            .nice()
            .range([margin["left"] + 20, width - margin["right"]]);

    const y = d3.scaleTime()
            .domain(d3.extent(data, d => timeToDate(d["Time"])).reverse())
            .nice()
            .range([height - (margin["bottom"] + 20), margin["top"]]);

    const svg = d3.create("svg")
            .attr("viewBox", [0, 0, width, height])
            .attr("style", "max-width: 100%; height: auto;");

    svg.append("g")
        .attr("id", "x-axis")
        .attr("transform", `translate(0,${height - margin["bottom"]})`)
        .call(d3.axisBottom(x).tickFormat(year => String(year)))
        .call(g => g.select(".domain").remove())
        .call(g => g.append("text")
            .attr("x", width)
            .attr("y", margin["bottom"] - 4)
            .attr("fill", "currentColor")
            .attr("text-anchor", "end")
            .text("Year →"));

    svg.append("g")
        .attr("id", "y-axis")
        .attr("transform", `translate(${margin["left"]},0)`)
        .call(d3.axisLeft(y).tickFormat(seconds => dateToTime(seconds)))
        .call(g => g.select(".domain").remove())
        .call(g => g.append("text")
            .attr("x", -margin["left"])
            .attr("y", 10)
            .attr("fill", "currentColor")
            .attr("text-anchor", "start")
            .text("↑ Times in minutes"));

    svg.append("g")
        .attr("stroke", "currentColor")
        .attr("stroke-opacity", 0.1)
        .call(g => g.append("g")
            .selectAll("line")
            .data(x.ticks())
            .join("line")
            .attr("x1", d => 0.5 + x(d))
            .attr("x2", d => 0.5 + x(d))
            .attr("y1", margin["top"])
            .attr("y2", height - margin["bottom"]));

    svg.append("g")
        .attr("stroke", "currentColor")
        .attr("stroke-opacity", 0.1)
        .call(g => g.append("g")
            .selectAll("line")
            .data(y.ticks())
            .join("line")
            .attr("y1", d => 0.5 + y(d))
            .attr("y2", d => 0.5 + y(d))
            .attr("x1", margin["left"])
            .attr("x2", width - margin["right"]));

    svg.append("g")
        .attr("stroke", "black")
        .attr("stroke-width", 1)
        .selectAll("circle")
        .data(data)
        .join("circle")
        .attr("class", "dot")
        .attr("data-xvalue", d => d["Year"])
        .attr("data-yvalue", d => timeToDate(d["Time"]))
        .attr("r", 6)
        .attr("cx", d => x(d["Year"]))
        .attr("cy", d => y(timeToDate(d["Time"])))
        .attr("fill", d => d["Doping"] === "" ? "orange" : "steelblue")
        .on("mouseover", (event, d) => {
            const tooltip = document.querySelector("#tooltip");
            tooltip.setAttribute("data-year", d["Year"]);
            tooltip.setAttribute("style", `
                left: ${event.pageX + 12}px;
                top: ${event.pageY - 28}px;
                visibility: visible;
                opacity: 1;
                display: flex;
                flex-flow: column;
                align-items: center;
                justify-content: center;
            `);
            tooltip.innerHTML = `
                <p>${d["Name"]}</p>
                <p>Country: ${d["Nationality"]}</p>
                <p>Time: ${d["Time"]}</p>
                <p>Year: ${d["Year"]}</p>
                <p>${d["Doping"]}</p>`;
        })
        .on("mouseout", () => {
            const tooltip = document.querySelector("#tooltip");
            tooltip.setAttribute("style", "visibility: hidden; opacity: 0; transition: opacity 1s;");
        })
        .on("click", (event, d) => {
            const link = document.createElement("a");
            link.setAttribute("href", d["URL"]);
            link.setAttribute("target", "_blank");
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        });

        svg.append("g")
        .attr("id", "legend")
        .attr("transform", `translate(${margin["left"]},0)`)
        .call(g => g.append("text")
            .attr("x", -margin["left"])
            .attr("y", 10)
            .attr("fill", "currentColor")
            .attr("text-anchor", "start")
            .text("No doping allegations"))
        .call(g => g.append("text")
            .attr("x", -margin["left"])
            .attr("y", 10)
            .attr("fill", "currentColor")
            .attr("text-anchor", "start")
            .text("Riders with doping allegations"));

    return svg.node();
}

async function main() {
    const dataSet = await getData(dataUrl);
    const svg = createScatterplot(dataSet);
    container.appendChild(svg);
}

main();
