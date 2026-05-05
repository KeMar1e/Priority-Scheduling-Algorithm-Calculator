let processes = [];

const colors = ['#d9c9bc', '#bdd9bc', '#bcccd9', '#d7bcd9', '#847a72', '#e2cb9b', '#76726e', '#9d876c', '#acc4c8', '#c1a586', '#d9c9bc', '#8ca3ab'];

function addProcess() {
  const processName = document.getElementById('processName').value;
  const arrivalTime = parseInt(document.getElementById('arrivalTime').value);
  const burstTime = parseInt(document.getElementById('burstTime').value);
  const priority = parseInt(document.getElementById('priority').value);

  // Assign a color to each process
  const color = colors[processes.length % colors.length];

  processes.push({ processName, arrivalTime, burstTime, priority, color });

  document.getElementById('processForm').reset();
  displayProcesses();
}

function displayProcesses() {
  const output = processes.map(p => `Process: ${p.processName}, Arrival Time: ${p.arrivalTime}, Burst Time: ${p.burstTime}, Priority: ${p.priority}`).join('<br>');
  document.getElementById('scheduleOutput').innerHTML = output;
}

function computeSchedule() {
  const sortedProcesses = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime || a.priority - b.priority);

  let currentTime = 0;
  let schedule = 'Schedule:<br>';
  let ganttChart = '<div class="gantt-chart-label">Gantt Chart</div><div class="gantt-chart">';

  sortedProcesses.forEach(p => {
    if (currentTime < p.arrivalTime) {
      ganttChart += `<div class="gantt-bar" style="width: ${(p.arrivalTime - currentTime) * 20}px; background-color: #f4f4f4;"></div>`;
      currentTime = p.arrivalTime;
    }
    schedule += `Process: ${p.processName}, Start Time: ${currentTime}, End Time: ${currentTime + p.burstTime}<br>`;
    ganttChart += `<div class="gantt-bar" style="width: ${p.burstTime * 20}px; background-color: ${p.color};">
                     <span class="gantt-label">${p.processName}</span>
                   </div>`;
    currentTime += p.burstTime;
  });

  // Add a white space at the end of the Gantt chart
  const totalWidth = 600; // Total width of the Gantt chart container
  const usedWidth = currentTime * 20; // Width used by processes
  const idleWidth = totalWidth - usedWidth; // Calculate idle width

  if (idleWidth > 0) {
    ganttChart += `<div class="gantt-bar" style="width: ${idleWidth}px; background-color: white;"></div>`;
  }

  ganttChart += '</div>';

  let waitingTimeSum = 0;
  let turnaroundTimeSum = 0;
  let finishTimeSum = 0;
  let summaryTable = '<table class="summary-table"><thead><tr><th>Process</th><th>Arrival Time</th><th>Burst Time</th><th>Priority</th><th>Waiting Time</th><th>Finish Time</th><th>Turnaround Time</th></tr></thead><tbody>';

  let waitingTimes = {};
  let completionTimes = {};
  currentTime = 0;

  sortedProcesses.forEach(p => {
    if (currentTime < p.arrivalTime) {
      currentTime = p.arrivalTime;
    }
    completionTimes[p.processName] = currentTime + p.burstTime;
    currentTime += p.burstTime;
  });

  currentTime = 0;
  sortedProcesses.forEach(p => {
    if (currentTime < p.arrivalTime) {
      currentTime = p.arrivalTime;
    }
    waitingTimes[p.processName] = currentTime - p.arrivalTime;
    currentTime += p.burstTime;
  });

  processes.forEach(p => {
    const waitingTime = waitingTimes[p.processName] || 0;
    const finishTime = completionTimes[p.processName] || 0;
    const turnaroundTime = finishTime - p.arrivalTime;
    waitingTimeSum += waitingTime;
    turnaroundTimeSum += turnaroundTime;
    finishTimeSum += finishTime;

    summaryTable += `<tr>
      <td>${p.processName}</td>
      <td>${p.arrivalTime}</td>
      <td>${p.burstTime}</td>
      <td>${p.priority}</td>
      <td>${waitingTime}</td>
      <td>${finishTime}</td>
      <td>${turnaroundTime}</td>
    </tr>`;
  });

  const avgWaitingTime = (waitingTimeSum / processes.length).toFixed(2);
  const avgTurnaroundTime = (turnaroundTimeSum / processes.length).toFixed(2);
  const avgFinishTime = (finishTimeSum / processes.length).toFixed(2);

  summaryTable += `</tbody><tfoot><tr>
    <td colspan="4">Average</td>
    <td>${avgWaitingTime}</td>
    <td>${avgFinishTime}</td>
    <td>${avgTurnaroundTime}</td>
  </tr></tfoot></table>`;

  document.getElementById('scheduleOutput').innerHTML = schedule + '<br>' + ganttChart + '<br>' + summaryTable;
}