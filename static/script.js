document.addEventListener('DOMContentLoaded', ()=>{
    const fileInput = document.getElementById('logFile');
    const dropzone = document.getElementById('dropzone');
    const selectedFile = document.getElementById('selectedFile');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const clearBtn = document.getElementById('clearBtn');
    const output = document.getElementById('output');
    const copyBtn = document.getElementById('copyBtn');
    const downloadBtn = document.getElementById('downloadBtn');

    function updateSelectedText() {
        if (fileInput.files.length) selectedFile.textContent = fileInput.files[0].name;
        else selectedFile.textContent = 'No file selected';
    }

    // Clicking dropzone opens file selector
    dropzone.addEventListener('click', ()=> fileInput.click());

    // File selected via input
    fileInput.addEventListener('change', updateSelectedText);

    // Drag & drop handlers
    ['dragenter','dragover'].forEach(evt=>dropzone.addEventListener(evt, e=>{
        e.preventDefault(); e.stopPropagation(); dropzone.classList.add('dragover');
    }));
    ['dragleave','drop','dragend'].forEach(evt=>dropzone.addEventListener(evt, e=>{
        e.preventDefault(); e.stopPropagation(); dropzone.classList.remove('dragover');
    }));

    dropzone.addEventListener('drop', e=>{
        const dt = e.dataTransfer;
        if (dt && dt.files && dt.files.length) {
            fileInput.files = dt.files;
            updateSelectedText();
        }
    });

    analyzeBtn.addEventListener('click', ()=> analyzeLog());
    clearBtn.addEventListener('click', ()=>{
        fileInput.value = '';
        updateSelectedText();
        output.classList.add('empty');
        output.textContent = 'No analysis yet';
    });

    copyBtn.addEventListener('click', async ()=>{
        const text = output.textContent || '';
        try { await navigator.clipboard.writeText(text); copyBtn.textContent = 'Copied'; setTimeout(()=>copyBtn.textContent='Copy',1200);}catch(e){alert('Copy failed')}
    });

    downloadBtn.addEventListener('click', ()=>{
        const text = output.textContent || '';
        if (!text) return;
        const blob = new Blob([text],{type:'text/plain'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = (fileInput.files[0]? fileInput.files[0].name.replace(/\.log$/i,'') : 'analysis') + '_analysis.txt';
        document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    });

    updateSelectedText();

    async function analyzeLog(){
        if (!fileInput.files.length) { alert('Please upload a log file'); return; }
        const formData = new FormData();
        formData.append('file', fileInput.files[0]);

        output.classList.remove('empty');
        output.textContent = '⏳ Analyzing logs...';
        analyzeBtn.disabled = true; analyzeBtn.textContent='Analyzing...';

        try{
            const resp = await fetch('/analyze-log/', {method:'POST', body:formData});
            let data;
            try{ data = await resp.json(); }catch(e){ throw new Error('Invalid server response'); }

            if (data.error) {
                output.textContent = '❌ ' + data.error;
            } else {
                output.textContent = `📄 File: ${data.filename}\n\n${data.analysis}`;
            }
        }catch(err){
            output.textContent = '❌ ' + (err.message || 'Analysis failed');
        }finally{
            analyzeBtn.disabled = false; analyzeBtn.textContent='Analyze';
        }
    }
});
