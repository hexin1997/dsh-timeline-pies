window.__ModuleLoader__.load({
  id: '@local/timeline-pies',
  factory() {
    // Require the original row contract. Neither the overview nor the dock matches.
    const controls = '.timeline-task-title[data-tree-id][data-task-id] + .timeline-progress[role="progressbar"][aria-valuenow][data-status] + .timeline-percent';
    const row = `.timeline-task-tree .timeline-task:has(> ${controls})`;
    const pie = `${row} > .timeline-progress`;
    // The disclosure stays mounted even when a group is collapsed.
    const group = `${row}:has(> .timeline-disclosure[aria-expanded])`;
    const leaf = `${row}:has(> .timeline-leaf)`;
    const icon = `${leaf} > .timeline-progress`;
    const ring = `${group} > .timeline-progress`;
    const glyph = (path, width = 1.8, fill = 'none') => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'><path d='${path}' fill='${fill}' stroke='black' stroke-width='${width}' stroke-linecap='round' stroke-linejoin='round'/></svg>`)}") center/contain no-repeat`;
    const badge = `${group} > .timeline-task-title > small > [data-tone]`;
    const activeColor = 'var(--dsw-alias-state-business-primary,var(--dsw-alias-link,#3974ef))';
    const badges = [
      ['pending','待执行','#505563','#b9bfce','M5 2h10v3L5 15v3h10v-3L5 5Z'],
      ['active','执行中',activeColor,activeColor,'M6 4L15 10 6 16Z',1.5,'black'],
      ['paused','已暂停','#914e05','#f4b767','M6.5 5v10 M13.5 5v10',3.4],
      ['blocked','受阻','#bd3238','#ff858b','M18 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0 M4.4 15.6 15.6 4.4'],
      ['done','已完成','#15734f','#62d7a3','M3 10l4.5 4.5L17 5'],
      ['retired','已撤销','#505563','#b9bfce','M5 5l10 10 M15 5 5 15'],
    ].map(([state,label,light,dark,path,width,fill]) => `
      ${group}[data-status=${state}] {
        --local-badge-text:'${label}'; --local-badge-color:${light === dark ? light : `light-dark(${light},${dark})`};
        --local-badge-mask:${glyph(path,width,fill)};
      }
    `).join('');
    const css = `
      @property --local-pie-value { syntax: '<number>'; inherits: false; initial-value: 0; }
      @property --local-slice { syntax: '<color>'; inherits: false; initial-value: transparent; }
      ${row} > .timeline-leaf {display:none}
      ${row} > .timeline-percent {position:absolute; visibility:hidden; pointer-events:none}
      ${leaf} > .timeline-task-title > small:not(:has(.timeline-task-note,.timeline-priority-badge)),
      ${leaf} > .timeline-task-title > small > [data-tone] {
        position:absolute; width:1px; height:1px; clip-path:inset(50%); padding:0; overflow:hidden;
      }
      ${pie} {
        --local-pie-value:clamp(0,attr(aria-valuenow type(<number>),0),100);
        position:relative; flex:0 0 20px; width:20px; height:20px; min-width:0;
        overflow:visible; background:none; border:none; box-shadow:none; padding:0;
        color:var(--dsw-alias-state-business-primary,#3974ef); border-radius:50%;
        transition:--local-pie-value 400ms cubic-bezier(.2,.7,.3,1);
      }
      /* Move the native hit area with the icon, not just its painted glyph. */
      ${icon} {order:-1}
      /* Continue past expanded descendants only if another sibling follows.
         The last elbow belongs to the row, not its entire nested list. */
      .timeline-task-tree .timeline-tasks ul {border-inline-start-color:transparent}
      .timeline-task-tree .timeline-tasks ul > li::before {
        inset-inline-start:-13.5px; top:0; bottom:0; width:0;
        border-block-start:0; border-inline-start:1.5px solid var(--timeline-line);
      }
      .timeline-task-tree .timeline-tasks ul > li:last-child::before {content:none}
      .timeline-task-tree .timeline-tasks ul > li > .timeline-task::before {
        content:''; position:absolute; inset-inline-start:-13.5px; top:0; height:50%;
        width:13.5px; box-sizing:border-box; pointer-events:none;
        border-block-end:1.5px solid var(--timeline-line);
      }
      .timeline-task-tree .timeline-tasks ul > li:last-child > .timeline-task::before {
        border-inline-start:1.5px solid var(--timeline-line);
      }
      ${leaf}:where(.timeline-tasks ul > li > .timeline-task)::before {width:8.5px}
      ${leaf}:where(.timeline-tasks ul > li > .timeline-task) > .timeline-progress {
        margin-inline-start:-9px;
      }
      /* Leave native segment hit areas and their hover callbacks intact. */
      ${pie} > span {opacity:0; pointer-events:none}
      ${pie}[data-segmented] > span[data-part] {pointer-events:auto; height:100%}
      ${pie}::before, ${pie}::after {
        content:''; position:absolute; inset:2px; box-sizing:border-box; pointer-events:none;
      }
      ${icon} {color:light-dark(#505563,#b9bfce)}
      ${icon}::before {
        --local-pie-value:inherit; inset:1px; padding:1px;
        border-radius:50%; corner-shape:round; border:1.6px solid currentColor;
        background:conic-gradient(var(--local-slice) calc(var(--local-pie-value)*1%),transparent 0) content-box;
      }
      ${icon}::after {inset:0; background:currentColor; opacity:0; transition:opacity 90ms}
      ${icon}[data-status=active] {color:${activeColor}}
      ${icon}[data-status=active]::before {--local-slice:currentColor}
      ${icon}[data-status=active][aria-valuenow="0"]::after {inset:8px; border-radius:50%; opacity:1}
      ${icon}[data-status=paused] {color:light-dark(#914e05,#f4b767)}
      ${icon}[data-status=paused]::before {
        --local-slice:color-mix(in srgb,currentColor 25%,transparent);
      }
      ${icon}[data-status=paused]::after {opacity:1; mask:${glyph('M8.2 7.2v5.6 M11.8 7.2v5.6')}}
      ${icon}[data-status=blocked] {color:light-dark(#bd3238,#ff858b)}
      ${icon}[data-status=blocked]::after {opacity:1; mask:${glyph('M4.3 15.7 15.7 4.3')}}
      ${icon}[data-status=done] {color:light-dark(#15734f,#62d7a3)}
      ${icon}[data-status=done]::before {transition:--local-slice 90ms 400ms}
      ${icon}[data-status=done]::after {opacity:1; transition-delay:440ms; mask:${glyph('M5.9 10.2 8.6 12.9 14.2 7.3')}}
      ${icon}[data-status=retired]::after {opacity:1; mask:${glyph('M7.2 7.2 12.8 12.8 M12.8 7.2 7.2 12.8')}}
      ${leaf} > .timeline-task-title:focus-visible ~ .timeline-percent,
      ${icon}:is(:hover,:focus-visible) + .timeline-percent {
        inset-inline-start:0; top:calc(50% + 11px); z-index:2; min-width:0;
        line-height:14px; font-size:11px; visibility:visible; transition:visibility 0s 250ms;
        background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary);
        padding:0 4px; border-radius:4px; box-shadow:var(--dsw-elevation-panel); pointer-events:none;
      }
      ${row} {position:relative}
      ${group} {
        --local-group-tint:color-mix(in srgb,var(--dsw-alias-state-business-primary,#3974ef) 7%,transparent);
        background-image:linear-gradient(var(--local-group-tint),var(--local-group-tint));
        border-radius:var(--dsw-radius-md,8px);
      }
      ${group} > .timeline-task-title > span:first-child {font-weight:600}
      ${badges}
      ${group}[data-status=active] {
        --local-group-tint:color-mix(in srgb,var(--local-badge-color) 7%,transparent);
      }
      ${group}[data-status=active] > .timeline-task-title > span:first-child,
      ${ring}[data-status=active], ${ring}[data-status=active]::after {color:var(--local-badge-color)}
      ${badge} {
        display:inline-flex; align-items:center; gap:4px; padding:2px 7px;
        min-height:20px; border:0; border-radius:6px; box-shadow:none;
        color:var(--local-badge-color); background:color-mix(in srgb,var(--local-badge-color) 10%,transparent);
        font-size:12px; line-height:16px; font-weight:500; white-space:nowrap;
      }
      ${badge}::before {
        content:''; flex:none; width:14px; height:14px;
        background:currentColor; mask:var(--local-badge-mask);
      }
      ${badge}:lang(zh) {font-size:0; gap:0; letter-spacing:0}
      ${badge}:lang(zh)::after {content:var(--local-badge-text); margin-inline-start:4px; font-size:12px}
      /* Group and leaf treatments are mutually exclusive, including at 0 and 100. */
      ${ring} {
        flex:0 0 44px; width:44px; height:44px;
        --ring-track:color-mix(in srgb,var(--dsw-alias-label-secondary) 18%,transparent);
      }
      ${ring}[data-status=active] {--ring-track:color-mix(in srgb,var(--local-badge-color) 20%,transparent)}
      ${ring}[data-status=done] {color:var(--dsw-alias-state-success-primary,#10ae60)}
      ${ring}[data-status=pending] {color:var(--dsw-alias-label-secondary)}
      ${ring}[data-status=paused] {color:var(--dsw-alias-state-warn-primary,#cd8200)}
      ${ring}[data-status=blocked] {color:var(--dsw-alias-state-error-primary,#df4343)}
      ${ring}::before {
        --local-pie-value:inherit; inset:0; border-radius:50%; corner-shape:round;
        background:conic-gradient(currentColor calc(var(--local-pie-value)*1%),var(--ring-track) 0);
        mask:radial-gradient(closest-side,transparent calc(100% - 3.5px),black calc(100% - 3px));
      }
      ${ring}::after {
        content:attr(aria-valuenow) '%'; inset:0; display:grid; place-items:center;
        font-size:11px; font-weight:600; line-height:1; font-variant-numeric:tabular-nums;
        white-space:nowrap; direction:ltr; color:color-mix(in srgb,currentColor 62%,var(--dsw-alias-label-primary));
      }
      ${ring}[aria-valuenow*='.']::after {
        font-size:10px; letter-spacing:-0.25px; transform:scaleX(.9);
      }
      @media (prefers-reduced-motion:reduce) {
        ${pie}, ${pie}::before, ${pie}::after {transition:none!important}
      }
    `;
    // Native done is derived from every non-retired child, not rounded progress.
    function foldDecision(status, expanded, manual, handled) {
      if (status !== 'done') return 'reset';
      if (handled || manual || !expanded) return 'keep';
      return 'schedule';
    }
    function autoFold() {
      const handled = new Set();
      const waiting = new Set();
      const deferred = new WeakSet();
      let timer;
      const disclosure = ':scope > button.timeline-disclosure[aria-expanded]';
      const title = ':scope > button.timeline-task-title[data-tree-id][data-task-id]';
      const keyOf = el => {
        const data = el.querySelector(title)?.dataset;
        return data && JSON.stringify([data.treeId,data.taskId]);
      };
      function remember(key) {
        handled.add(key);
        if (handled.size > 15000) handled.delete(handled.values().next().value);
      }
      function flush() {
        timer = undefined;
        // Query only at completion, in reverse tree order, with no depth limit.
        const ready = [...document.querySelectorAll(group)].filter(el => waiting.has(el)).reverse();
        waiting.clear();
        for (const el of ready) {
          const key = keyOf(el);
          const button = el.querySelector(disclosure);
          const list = el.nextElementSibling;
          if (!el.isConnected || !key || handled.has(key) || el.dataset.status !== 'done' ||
              button?.getAttribute('aria-expanded') !== 'true' || !list?.matches('ul') ||
              !list.querySelector(':scope > li > .timeline-task') ||
              list.querySelector('.timeline-task:not([data-status="done"])')) continue;
          if (list.contains(document.activeElement)) { deferred.add(el); continue; }
          remember(key);
          button.click();
        }
      }
      function consider(el, manual = false) {
        waiting.delete(el);
        deferred.delete(el);
        if (!el.isConnected || !el.matches(group)) return;
        const key = keyOf(el);
        const button = el.querySelector(disclosure);
        if (!key || !button) return;
        const action = foldDecision(el.dataset.status,button.getAttribute('aria-expanded') === 'true',manual,handled.has(key));
        if (action === 'reset') { handled.delete(key); return; }
        if (action === 'keep') { remember(key); return; }
        waiting.add(el);
        clearTimeout(timer);
        timer = setTimeout(flush,600);
      }
      function onBlur(event) {
        for (let list = event.target.closest?.('.timeline-tasks ul'); list; list = list.parentElement?.closest('.timeline-tasks ul')) {
          const el = list.previousElementSibling;
          if (deferred.has(el) && !(event.relatedTarget instanceof Node && list.contains(event.relatedTarget))) consider(el);
        }
      }
      const observer = new MutationObserver(records => {
        const rows = new Set();
        const toggled = new Set();
        for (const r of records) {
          if (r.type === 'attributes') {
            const el = r.target.closest('.timeline-task');
            if (!el) continue;
            if (r.attributeName === 'aria-expanded' && r.target.matches('.timeline-disclosure')) toggled.add(el);
            rows.add(el);
          } else for (const node of r.addedNodes) {
            if (node.nodeType !== 1) continue;
            if (node.matches('.timeline-disclosure')) rows.add(node.parentElement);
            for (const b of node.getElementsByClassName('timeline-disclosure')) rows.add(b.parentElement);
          }
        }
        for (const el of rows) if (el) {
          let manual = toggled.has(el);
          for (let list = el.closest('.timeline-tasks ul'); !manual && list; list = list.parentElement?.closest('.timeline-tasks ul')) {
            manual = toggled.has(list.previousElementSibling);
          }
          consider(el, manual);
        }
      });
      observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,
        attributeFilter:['data-status','data-tree-id','data-task-id','aria-expanded']});
      document.addEventListener('focusout',onBlur,true);
      document.querySelectorAll(group).forEach(el => consider(el));
      return () => {
        observer.disconnect(); clearTimeout(timer); waiting.clear(); handled.clear();
        document.removeEventListener('focusout',onBlur,true);
      };
    }
    // Timeline appends trees in creation order. Compare IDs, not titles or counts.
    function followTarget(lastSeen, ids, selected, active, createdAt) {
      const latest = ids.at(-1);
      if (ids.length < 2 || !ids.includes(selected) || lastSeen?.id === latest) return null;
      if (lastSeen) {
        if (ids.includes(lastSeen.id)) return latest;
        return active === latest && createdAt > lastSeen.time ? latest : null;
      }
      // First load after an upgrade: recover the one-behind case only.
      return selected === ids.at(-2) && (!active || active === latest) ? latest : null;
    }
    function pickerAction(count, target, selected, counter, rendered, attempt) {
      if (selected === target && counter === `${count}/${count}` && (!rendered || rendered === target)) {
        return attempt >= 2 ? 'confirmed' : 'wait';
      }
      if (attempt >= 3) return 'stop';
      return attempt === 2 && counter === `${count-1}/${count}` ? 'next' : 'select';
    }
    function followTrees(ctx) {
      const picker = '.timeline-task-tree .timeline-tree-picker > select';
      const timers = new Map();
      const memory = new Map();
      const keyFor = select => 'timeline-pies:last:' + JSON.stringify([
        ctx.get('sidebarRight')?.mounted?.getSnapshot?.() ?? null, select.options[0]?.value
      ]);
      function currentView() {
        const session = ctx.get('sidebarRight')?.mounted?.getSnapshot?.();
        return session && ctx.get('sessions')?.binding?.(session)?.session?.projections?.faceOf?.('timeline')?.getSnapshot?.();
      }
      function read(key) {
        try { return memory.get(key) || JSON.parse(sessionStorage.getItem(key)); }
        catch { return memory.get(key); }
      }
      function save(key,id,time) {
        const record = {id,time};
        memory.set(key,record);
        try { sessionStorage.setItem(key,JSON.stringify(record)); } catch { /* in-memory fallback */ }
      }
      function cancel(select) {
        clearTimeout(timers.get(select));
        timers.delete(select);
      }
      function manual(event) {
        if (!event.isTrusted) return;
        const nav = event.target.closest?.('.timeline-tree-navigation');
        const select = nav?.querySelector(picker);
        if (!select || !select.options.length || event.target.closest('.timeline-tree-actions')) return;
        if (event.type === 'click' && !event.target.closest('button.timeline-icon-button')) return;
        cancel(select);
        const id = select.options[select.options.length-1].value;
        save(keyFor(select),id,currentView()?.trees?.find?.(tree => tree.id === id)?.createdAt);
      }
      function check(select, attempt = 0, expectedKey, expectedId) {
        cancel(select);
        if (!select.isConnected || !select.options.length) return;
        const key = keyFor(select);
        const ids = Array.from(select.options, option => option.value);
        const latest = ids.at(-1);
        if (attempt && (key !== expectedKey || latest !== expectedId)) return;
        const view = currentView();
        const createdAt = view?.trees?.find?.(tree => tree.id === latest)?.createdAt;
        const target = expectedId || followTarget(read(key),ids,select.value,view?.activeTreeId,createdAt);
        if (!target) return save(key,latest,createdAt);
        const section = select.closest('.timeline-task-tree');
        const label = select.closest('.timeline-tree-label');
        const counter = label?.querySelector('small')?.textContent?.replace(/\s/g,'');
        const rendered = section.querySelector('.timeline-tasks .timeline-task-title[data-tree-id]')?.dataset.treeId;
        const action = pickerAction(ids.length,target,select.value,counter,rendered,attempt);
        if (action === 'confirmed') return save(key,latest,createdAt);
        if (action === 'stop') return;
        const next = label?.nextElementSibling;
        if (action === 'next' && next?.matches('button.timeline-icon-button:not(:disabled)')) {
          next.click();
        } else if (action !== 'wait') {
          select.value = target;
          select.dispatchEvent(new Event('change',{bubbles:true}));
        }
        timers.set(select,setTimeout(() => check(select,attempt+1,key,target),[80,200,450][attempt]));
      }
      const observer = new MutationObserver(records => {
        const changed = new Set();
        for (const record of records) {
          if (record.target.matches?.(picker)) changed.add(record.target);
          for (const node of record.addedNodes) {
            if (node.nodeType !== 1) continue;
            if (node.matches(picker)) changed.add(node);
            for (const select of node.getElementsByTagName('select')) if (select.matches(picker)) changed.add(select);
          }
        }
        for (const select of changed) check(select);
      });
      observer.observe(document.documentElement,{childList:true,subtree:true});
      document.addEventListener('change',manual,true);
      document.addEventListener('click',manual,true);
      document.querySelectorAll(picker).forEach(select => check(select));
      return () => {
        observer.disconnect();
        document.removeEventListener('change',manual,true);
        document.removeEventListener('click',manual,true);
        timers.forEach(id => clearTimeout(id));
        timers.clear();
      };
    }
    return {apply(ctx) {
      ctx.effect(() => followTrees(ctx));
      if (!CSS.supports('opacity','attr(aria-valuenow type(<number>), 0)')) return;
      ctx.effect(() => {
        const style = document.createElement('style');
        style.dataset.localTimelinePies = '1';
        style.textContent = css;
        document.head.append(style);
        const dispose = autoFold();
        return () => { dispose(); style.remove(); };
      });
    }};
  }
});
