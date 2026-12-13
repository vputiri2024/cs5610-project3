import { useEffect, useId, useRef } from "react";
import PropTypes from "prop-types";
import {
  CategoryScale,
  Chart,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { Card } from "react-bootstrap";
import "./LineChart.css";

Chart.register(
  CategoryScale,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
);

export default function LineChart({
  title,
  labels,
  values,
  formatValue = String,
  min,
  max,
  summary,
  collapsible = false,
}) {
  const canvas = useRef(null);
  const summaryId = useId();
  // A single point has no trend to draw.
  const hasTrend = values.length > 1;

  useEffect(() => {
    if (!hasTrend) return;
    const chart = new Chart(canvas.current, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            data: values,
            borderColor: "#1f4e79",
            backgroundColor: "#1f4e79",
            cubicInterpolationMode: "monotone",
            pointRadius: 2,
            pointHoverRadius: 5,
          },
        ],
      },
      options: {
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: { label: (item) => formatValue(item.parsed.y) },
          },
        },
        scales: {
          y: { min, max, grace: "5%", ticks: { callback: formatValue } },
        },
      },
    });
    return () => chart.destroy();
  }, [hasTrend, labels, values, formatValue, min, max]);

  const body = hasTrend ? (
    <>
      {summary && (
        <p id={summaryId} className="mb-2">
          {summary}
        </p>
      )}
      <div className="line-chart">
        <canvas
          ref={canvas}
          role="img"
          aria-label={title}
          aria-describedby={summary ? summaryId : undefined}
        />
      </div>
      <details className="mt-2">
        <summary className="small">Show values</summary>
        <div className="line-chart__values">
          <table className="table table-sm small mb-0">
            <caption className="visually-hidden">{title}</caption>
            <thead>
              <tr>
                <th scope="col">Day</th>
                <th scope="col">Value</th>
              </tr>
            </thead>
            <tbody>
              {labels.map((label, index) => (
                <tr key={label}>
                  <th scope="row" className="fw-normal">
                    {label}
                  </th>
                  <td>{formatValue(values[index])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  ) : (
    <p className="text-body-secondary mb-0">Not enough history to chart yet.</p>
  );

  if (collapsible) {
    return (
      <Card body className="shadow-sm">
        <details open className="line-chart__collapsible">
          <summary>
            <h2 className="h6 d-inline">{title}</h2>
          </summary>
          <div className="mt-2">{body}</div>
        </details>
      </Card>
    );
  }

  return (
    <Card body className="h-100 shadow-sm">
      <h2 className="h6">{title}</h2>
      {body}
    </Card>
  );
}

LineChart.propTypes = {
  title: PropTypes.string.isRequired,
  labels: PropTypes.arrayOf(PropTypes.string).isRequired,
  values: PropTypes.arrayOf(PropTypes.number).isRequired,
  formatValue: PropTypes.func,
  min: PropTypes.number,
  max: PropTypes.number,
  summary: PropTypes.string,
  collapsible: PropTypes.bool,
};
