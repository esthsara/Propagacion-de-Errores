
function showMenu() {
    document.getElementById('menu').style.display = 'flex';
    document.getElementById('carbon-problem').classList.remove('active');
    document.getElementById('newton-problem').classList.remove('active');
}

function showProblem(type) {
    document.getElementById('menu').style.display = 'none';
    if (type === 'carbon') {
        document.getElementById('carbon-problem').classList.add('active');
    } else if (type === 'newton') {
        document.getElementById('newton-problem').classList.add('active');
    }
}

function solveCarbonProblem() {
    const ratio = parseFloat(document.getElementById('carbon-ratio').value);
    const ratioError = parseFloat(document.getElementById('carbon-ratio-error').value);
    const halfLife = parseFloat(document.getElementById('carbon-halflife').value);
    const halfLifeError = parseFloat(document.getElementById('carbon-halflife-error').value);

    // Calcular constante k
    const k = Math.log(2) / halfLife;
    
    // Calcular edad: t = -ln(ratio) / k
    const age = -Math.log(ratio) / k;
    
    // Propagación del error usando derivadas parciales
    // dt/d(ratio) = -1/(ratio * k)
    const dtdratio = -1 / (ratio * k);
    
    // dt/dk = ln(ratio) / k^2
    const dtdk = Math.log(ratio) / (k * k);
    
    // dk/d(halfLife) = -ln(2) / halfLife^2
    const dkdhalflife = -Math.log(2) / (halfLife * halfLife);
    
    // dt/d(halfLife) = dt/dk * dk/d(halfLife)
    const dtdhalflife = dtdk * dkdhalflife;
    
    // Error total en la edad
    const ageError = Math.abs(dtdratio * ratioError) + Math.abs(dtdhalflife * halfLifeError);
    
    const resultsDiv = document.getElementById('carbon-results');
    resultsDiv.innerHTML = `
        <div class="results">
            <h4>Resultados</h4>
            <div class="result-item">
                <strong>Constante de decaimiento (k):</strong> ${k.toExponential(6)} años⁻¹
            </div>
            <div class="result-item">
                <strong>Edad estimada:</strong> ${age.toFixed(0)} años
            </div>
            <div class="result-item">
                <strong>Error propagado:</strong> ±${ageError.toFixed(0)} años
            </div>
            <div class="result-item">
                <strong>Resultado final:</strong> ${age.toFixed(0)} ± ${ageError.toFixed(0)} años
            </div>
            <div class="result-item">
                <strong>Error relativo:</strong> ${(ageError/age * 100).toFixed(2)}%
            </div>
        </div>
        
        <div class="error-analysis">
            <h4>Análisis de Propagación del Error</h4>
            <p><strong>Derivada parcial ∂t/∂(ratio):</strong> ${dtdratio.toFixed(2)} años</p>
            <p><strong>Derivada parcial ∂t/∂(vida media):</strong> ${dtdhalflife.toFixed(6)} años²</p>
            <p><strong>Contribución del error en ratio:</strong> ±${Math.abs(dtdratio * ratioError).toFixed(0)} años</p>
            <p><strong>Contribución del error en vida media:</strong> ±${Math.abs(dtdhalflife * halfLifeError).toFixed(0)} años</p>
            <p><strong>La mayor fuente de error proviene de:</strong> ${Math.abs(dtdratio * ratioError) > Math.abs(dtdhalflife * halfLifeError) ? 'la medición de la proporción' : 'la incertidumbre en la vida media'}</p>
        </div>
    `;
}

function solveNewtonProblem() {
    const T_normal = parseFloat(document.getElementById('newton-t0').value); // Temperatura normal del cuerpo (98.6°F)
    const T_normal_error = parseFloat(document.getElementById('newton-t0-error').value);
    const T0 = parseFloat(document.getElementById('newton-t1').value); // Temperatura a las 9:18 PM (79.5°F)
    const T0_error = parseFloat(document.getElementById('newton-t1-error').value);
    const T1 = parseFloat(document.getElementById('newton-t2').value); // Temperatura a las 10:18 PM (78.0°F)
    const T1_error = parseFloat(document.getElementById('newton-t2-error').value);
    const Ts = parseFloat(document.getElementById('newton-ts').value); // Temperatura ambiente (69°F)
    const Ts_error = parseFloat(document.getElementById('newton-ts-error').value);

    // Determinar k usando las dos mediciones reales
    // T(1) = Ts + (T0 - Ts)e^(-k*1) => k = ln((T0-Ts)/(T1-Ts))
    const k = Math.log((T0 - Ts) / (T1 - Ts));
    
    // Calcular el tiempo de muerte real
    // Necesitamos encontrar cuándo T(t) = T_normal = 98.6°F
    // T_normal = Ts + (T0 - Ts)e^(-k*t_death)
    // (T_normal - Ts) = (T0 - Ts)e^(-k*t_death)
    // e^(-k*t_death) = (T_normal - Ts)/(T0 - Ts)
    // -k*t_death = ln((T_normal - Ts)/(T0 - Ts))
    // t_death = -ln((T_normal - Ts)/(T0 - Ts))/k
    
    const t_death = -Math.log((T_normal - Ts) / (T0 - Ts)) / k;
    
    // Convertir a horas y minutos
    const hours_death = Math.floor(t_death);
    const minutes_death = Math.round((t_death - hours_death) * 60);
    
    // Calcular el tiempo de muerte real
    const death_hour = 21 - hours_death; // 21 = 9 PM
    const death_minute = 18 - minutes_death;
    let final_hour = death_hour;
    let final_minute = death_minute;
    
    if (final_minute < 0) {
        final_minute += 60;
        final_hour -= 1;
    }
    if (final_hour < 0) {
        final_hour += 24;
    }
    
    const timeOfDeath = `${final_hour}:${final_minute.toString().padStart(2, '0')} PM`;
    
    // Para el cálculo del error en k, usamos propagación
    // k = ln((T0-Ts)/(T1-Ts))
    // dk/dT0 = 1/(T0-Ts)
    const dkdT0 = 1 / (T0 - Ts);
    // dk/dT1 = -1/(T1-Ts)
    const dkdT1 = -1 / (T1 - Ts);
    // dk/dTs = -1/(T0-Ts) + 1/(T1-Ts)
    const dkdTs = -1/(T0 - Ts) + 1/(T1 - Ts);
    
    const k_error = Math.abs(dkdT0 * T0_error) + Math.abs(dkdT1 * T1_error) + Math.abs(dkdTs * Ts_error);
    
    // Error en el tiempo de muerte
    // t_death = -ln((T_normal - Ts)/(T0 - Ts))/k
    // dt_death/dT_normal = -1/(k*(T_normal - Ts))
    const dtdT_normal = -1 / (k * (T_normal - Ts));
    // dt_death/dT0 = 1/(k*(T0 - Ts))
    const dtdT0 = 1 / (k * (T0 - Ts));
    // dt_death/dTs = 1/(k*(T_normal - Ts)) - 1/(k*(T0 - Ts))
    const dtdTs = 1/(k * (T_normal - Ts)) - 1/(k * (T0 - Ts));
    // dt_death/dk = ln((T_normal - Ts)/(T0 - Ts))/k^2
    const dtdk = Math.log((T_normal - Ts) / (T0 - Ts)) / (k * k);
    
    const t_death_error = Math.abs(dtdT_normal * T_normal_error) + 
                            Math.abs(dtdT0 * T0_error) + 
                            Math.abs(dtdTs * Ts_error) + 
                            Math.abs(dtdk * k_error);
    
    const resultsDiv = document.getElementById('newton-results');
    resultsDiv.innerHTML = `
        <div class="results">
            <h4>Resultados </h4>
            <div class="result-item">
                <strong>Constante de enfriamiento (k):</strong> ${k.toFixed(6)} h⁻¹
            </div>
            <div class="result-item">
                <strong>Error en k:</strong> ±${k_error.toFixed(6)} h⁻¹
            </div>
            <div class="result-item">
                <strong>Tiempo transcurrido desde la muerte:</strong> ${t_death.toFixed(2)} horas
            </div>
            <div class="result-item">
                <strong>Error en tiempo de muerte:</strong> ±${t_death_error.toFixed(2)} horas
            </div>
            <div class="result-item">
                <strong>Tiempo estimado de muerte:</strong> ${timeOfDeath}
            </div>
            <div class="result-item">
                <strong>Rango de incertidumbre:</strong> ±${(t_death_error * 60).toFixed(0)} minutos
            </div>
        </div>
        
        <div class="error-analysis">
            <h4>Análisis de Propagación del Error</h4>
            <p><strong>∂k/∂T0 (temperatura 9:18 PM):</strong> ${dkdT0.toFixed(6)} h⁻¹/°F</p>
            <p><strong>∂k/∂T1 (temperatura 10:18 PM):</strong> ${dkdT1.toFixed(6)} h⁻¹/°F</p>
            <p><strong>∂k/∂Ts (temperatura ambiente):</strong> ${dkdTs.toFixed(6)} h⁻¹/°F</p>
            <p><strong>Contribución de error de T0:</strong> ±${Math.abs(dkdT0 * T0_error).toFixed(6)} h⁻¹</p>
            <p><strong>Contribución de error de T1:</strong> ±${Math.abs(dkdT1 * T1_error).toFixed(6)} h⁻¹</p>
            <p><strong>Contribución de error de Ts:</strong> ±${Math.abs(dkdTs * Ts_error).toFixed(6)} h⁻¹</p>
            <p><strong>∂t_death/∂T_normal:</strong> ${dtdT_normal.toFixed(6)} h/°F</p>
            <p><strong>Contribución de error de T_normal:</strong> ±${Math.abs(dtdT_normal * T_normal_error).toFixed(2)} h</p>
        </div>
        
    `;
}

showMenu();
