"use client";
import { useState, useEffect } from "react";

export default function Home() {
  const [users,setUsers] = useState(250);
  const [peak,setPeak] = useState(180);
  const [storage,setStorage] = useState(100);
  const [transfer,setTransfer] = useState(50);
  const [osControl,setOsControl] = useState(false);
  const [campusData,setCampusData] = useState(false);
  const [result,setResult] = useState(null);
  const [name,setName] = useState("My Scenario");
  const [saved,setSaved] = useState([]);
  const [selected,setSelected] = useState([]);

  useEffect(() => {
    try {
      setSaved(JSON.parse(localStorage.getItem("cloudwise-scenarios") || "[]"));
    } catch {
      setSaved([]);
    }
  }, []);

  async function run() {
    const r = await fetch("/api/estimate", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        users:Number(users),
        peak:Number(peak),
        storage:Number(storage),
        transfer:Number(transfer),
        osControl,
        campusData
      })
    });
    const d = await r.json();
    if (!r.ok) {
      alert(d.error || "Calculation failed");
      return;
    }
    setResult(d);
  }

  function saveScenario() {
    if (!result) {
      alert("First click Get recommendation.");
      return;
    }

    const item = {
      id:Date.now(),
      name:name || "My Scenario",
      result,
      createdAt:new Date().toLocaleString()
    };

    const updated = [...saved,item];
    setSaved(updated);
    localStorage.setItem("cloudwise-scenarios",JSON.stringify(updated));
    alert("Scenario saved successfully!");
  }

  function deleteScenario(id) {
    const updated = saved.filter(s => s.id !== id);
    setSaved(updated);
    setSelected(selected.filter(x => x !== id));
    localStorage.setItem("cloudwise-scenarios",JSON.stringify(updated));
  }

  const comparison = saved.filter(s => selected.includes(s.id));

  return (
    <main>
      <section className="hero">
        <h1>☁️ CloudWise</h1>
        <p>Smart cloud service-model and cost advisor</p>
        <p>Compare cloud options and explore 24-hour auto-scaling.</p>
      </section>

      <div className="grid">
        <section className="card">
          <h2>Workload details</h2>

          <label>Number of users</label>
          <input type="number" value={users}
            onChange={e=>setUsers(e.target.value)} />

          <label>Peak traffic (requests/second)</label>
          <input type="number" value={peak}
            onChange={e=>setPeak(e.target.value)} />

          <label>Storage required (GB)</label>
          <input type="number" value={storage}
            onChange={e=>setStorage(e.target.value)} />

          <label>Monthly data transfer (GB)</label>
          <input type="number" value={transfer}
            onChange={e=>setTransfer(e.target.value)} />

          <label>
            <input type="checkbox" checked={osControl}
              onChange={e=>setOsControl(e.target.checked)} />
            Need OS-level control
          </label>

          <label>
            <input type="checkbox" checked={campusData}
              onChange={e=>setCampusData(e.target.checked)} />
            Sensitive data must stay on campus
          </label>

          <button onClick={run}>Get recommendation</button>
        </section>

        <section className="card">
          <h2>How CloudWise helps</h2>
          <p>• Recommends IaaS, PaaS or SaaS</p>
          <p>• Suggests deployment model</p>
          <p>• Calculates monthly cost</p>
          <p>• Simulates 24-hour auto-scaling</p>
        </section>
      </div>

      {result && <>
        <div className="grid">
          <section className="card">
            <h2>Recommendation</h2>
            <p className="big">{result.model}</p>
            <p>{result.deployment}</p>
            <p>Suggested compute: {result.size} instance</p>
          </section>

          <section className="card">
            <h2>Estimated monthly cost</h2>
            <p>Compute: ₹{result.compute.toFixed(2)}</p>
            <p>Storage: ₹{result.storageCost.toFixed(2)}</p>
            <p>Transfer: ₹{result.transferCost.toFixed(2)}</p>
            <p className="big">₹{result.total.toFixed(2)}</p>
          </section>
        </div>

        <section className="card">
          <h2>24-hour scaling simulation</h2>
          <div style={{overflowX:"auto"}}>
            <table cellPadding="9">
              <thead>
                <tr><th>Hour</th><th>Requests/sec</th><th>Instances</th></tr>
              </thead>
              <tbody>
                {result.scaling.map(x=>(
                  <tr key={x.hour}>
                    <td>{x.hour}:00</td>
                    <td>{x.requests}</td>
                    <td>{x.instances}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </>}

      <section className="card">
        <h2>Save Scenario</h2>
        <label>Scenario name</label>
        <input value={name} onChange={e=>setName(e.target.value)} />
        <button onClick={saveScenario}>Save Scenario</button>
        <p className="muted">Generate an estimate before saving.</p>
      </section>

      <section className="card">
        <h2>Saved Scenarios & Comparison</h2>

        {saved.length === 0 && <p>No scenarios saved yet.</p>}

        {saved.map(s=>(
          <div key={s.id} style={{
            display:"flex",gap:10,alignItems:"center",
            justifyContent:"space-between",padding:"12px 0",
            borderBottom:"1px solid #ddd"
          }}>
            <label>
              <input type="checkbox"
                checked={selected.includes(s.id)}
                onChange={e=>setSelected(old=>
                  e.target.checked
                  ? [...old,s.id]
                  : old.filter(id=>id!==s.id)
                )}
              />
              {s.name}
            </label>
            <span>₹{Number(s.result.total).toFixed(2)}</span>
            <button onClick={()=>deleteScenario(s.id)}>Delete</button>
          </div>
        ))}

        {comparison.length === 2 && (
          <div>
            <h3>Scenario Comparison</h3>
            {comparison.map(s=>(
              <p key={s.id}>
                <b>{s.name}:</b> ₹{Number(s.result.total).toFixed(2)}
              </p>
            ))}
          </div>
        )}

        <p className="muted">
          Select exactly two scenarios to compare.
        </p>
      </section>
    </main>
  );
}