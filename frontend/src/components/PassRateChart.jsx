import { useMemo } from "react";
import PropTypes from "prop-types";
import { formatDay, formatPercent } from "../lib/format.js";
import { describeTrend, trendSentence } from "../lib/trend.js";
import LineChart from "./LineChart.jsx";

export default function PassRateChart({
  daily,
  title = "Pass rate per day",
  collapsible = false,
}) {
  const labels = useMemo(() => daily.map((d) => formatDay(d.day)), [daily]);
  const values = useMemo(() => daily.map((d) => d.passRate), [daily]);
  const trend = describeTrend(values, { relative: false, threshold: 0.05 });
  const summary = trendSentence(trend, formatPercent);
  return (
    <LineChart
      title={title}
      labels={labels}
      values={values}
      formatValue={formatPercent}
      min={0}
      max={1}
      summary={summary && `Pass rate: ${summary}`}
      collapsible={collapsible}
    />
  );
}

PassRateChart.propTypes = {
  daily: PropTypes.arrayOf(
    PropTypes.shape({
      day: PropTypes.string.isRequired,
      passRate: PropTypes.number,
    }),
  ).isRequired,
  title: PropTypes.string,
  collapsible: PropTypes.bool,
};
