import React from 'react';

/**
 * Tabella generica editabile.
 * columns: [{key, label, type:'text'|'number', width}]
 * computed: [{label, get:(row)=>value, cls:(row)=>'gain'|'loss'|''}]
 * rows: array di oggetti
 * onChange(idx, key, value) | onDelete(idx) | onAdd()
 */
export default function DataTable({ columns, computed=[], rows, onChange, onDelete, onAdd, addLabel='Aggiungi riga' }) {
  return (
    <div className="table-wrap">
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {columns.map(c => <th key={c.key} className={c.type==='number'?'r':''}>{c.label}</th>)}
              {computed.map((c,i) => <th key={'c'+i} className="r">{c.label}</th>)}
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {columns.map(c => (
                  <td key={c.key} className={c.type==='number'?'r':''}>
                    <input
                      type={c.type||'text'}
                      step="any"
                      value={row[c.key] ?? (c.type==='number'?0:'')}
                      onChange={e => onChange(i, c.key, e.target.value)}
                    />
                  </td>
                ))}
                {computed.map((c,ci) => {
                  const val = c.get(row);
                  const cls = c.cls ? c.cls(row) : '';
                  return <td key={'cc'+ci} className={'r computed '+cls}>{val}</td>;
                })}
                <td><button className="btn-del" onClick={()=>onDelete(i)}>&times;</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {onAdd && (
        <div className="add-row-wrap">
          <button className="btn btn-ghost" onClick={onAdd}>+ {addLabel}</button>
        </div>
      )}
    </div>
  );
}
