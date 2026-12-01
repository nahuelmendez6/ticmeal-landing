/**
 * TICMEAL — B2B INTERACTIVITY, ACCESSIBILITY & SIMULATOR LOGIC
 */

document.documentElement.classList.add('js-enabled');

document.addEventListener('DOMContentLoaded', () => {
    const numberFormatter = new Intl.NumberFormat('es-AR');
    const currencyFormatter = new Intl.NumberFormat('es-AR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

    /* ======================================================================
       1. REUSABLE WAI-ARIA TABLIST CONTROLLER (Hero Preview + Role Tabs)
       ====================================================================== */
    function initTablist(tabSelector, panelSelector, dataAttr) {
        const tabs = Array.from(document.querySelectorAll(tabSelector));
        const panels = Array.from(document.querySelectorAll(panelSelector));

        if (!tabs.length || !panels.length) return null;

        function activateTab(tab, shouldFocus = false) {
            const targetId = tab.getAttribute(dataAttr);

            tabs.forEach((t) => {
                const isSelected = t === tab;
                t.classList.toggle('is-active', isSelected);
                t.setAttribute('aria-selected', String(isSelected));
                t.setAttribute('tabindex', isSelected ? '0' : '-1');
            });

            panels.forEach((panel) => {
                const isTarget = panel.id === targetId;
                panel.classList.toggle('is-active', isTarget);
                panel.hidden = !isTarget;
            });

            if (shouldFocus) {
                tab.focus();
            }
        }

        tabs.forEach((tab, index) => {
            tab.setAttribute('tabindex', tab.classList.contains('is-active') ? '0' : '-1');

            tab.addEventListener('click', () => activateTab(tab, false));

            tab.addEventListener('keydown', (event) => {
                let nextIndex = null;
                if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
                if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
                if (event.key === 'Home') nextIndex = 0;
                if (event.key === 'End') nextIndex = tabs.length - 1;

                if (nextIndex !== null) {
                    event.preventDefault();
                    activateTab(tabs[nextIndex], true);
                }
            });
        });

        return {
            activateByPanelId(panelId) {
                const matchingTab = tabs.find((t) => t.getAttribute(dataAttr) === panelId);
                if (matchingTab) activateTab(matchingTab, false);
            }
        };
    }

    initTablist('.frame-tab', '.frame-panel', 'data-hero-target');
    const roleTabsApi = initTablist('.role-tab', '.role-panel', 'data-role-target');

    // Allow footer role links to pre-select the corresponding tab when jumping to #roles
    document.querySelectorAll('[data-open-role]').forEach((link) => {
        link.addEventListener('click', () => {
            const targetRole = link.getAttribute('data-open-role');
            if (roleTabsApi && targetRole) {
                roleTabsApi.activateByPanelId(targetRole);
            }
        });
    });

    /* ======================================================================
       2. TRANSPARENT FINANCIAL IMPACT SIMULATOR
       ====================================================================== */
    const calcDiners = document.getElementById('calc-diners');
    const calcMealCost = document.getElementById('calc-meal-cost');
    const calcWaste = document.getElementById('calc-waste');
    const scenarioButtons = Array.from(document.querySelectorAll('.scenario-btn'));

    const dinersVal = document.getElementById('diners-val');
    const costVal = document.getElementById('cost-val');
    const wasteVal = document.getElementById('waste-val');

    const savingsDisplay = document.getElementById('calc-savings-display');
    const formulaNote = document.getElementById('calc-formula-note');
    const budgetDisplay = document.getElementById('calc-budget-display');
    const wasteCostDisplay = document.getElementById('calc-waste-cost-display');
    const mealsDisplay = document.getElementById('calc-meals-display');
    const hoursDisplay = document.getElementById('calc-hours-display');
    const btnTransferRoi = document.getElementById('btn-transfer-roi');

    const OPERATING_DAYS_PER_YEAR = 250;
    let selectedReductionRate = 0.25;

    function updateSimulator() {
        if (!calcDiners || !calcMealCost || !calcWaste) return;

        const diners = parseInt(calcDiners.value, 10) || 400;
        const mealCost = parseFloat(calcMealCost.value) || 5.5;
        const wastePct = parseInt(calcWaste.value, 10) || 18;
        const reductionPctLabel = Math.round(selectedReductionRate * 100);

        if (dinersVal) dinersVal.textContent = `${numberFormatter.format(diners)} personas`;
        if (costVal) costVal.textContent = `$${currencyFormatter.format(mealCost)} USD`;
        if (wasteVal) wasteVal.textContent = `${wastePct}%`;

        const annualMeals = diners * OPERATING_DAYS_PER_YEAR;
        const annualBudget = annualMeals * mealCost;
        const currentWasteCost = annualBudget * (wastePct / 100);
        const projectedSavings = currentWasteCost * selectedReductionRate;
        const mealsAvoided = Math.round(annualMeals * (wastePct / 100) * selectedReductionRate);

        // Operational hours saved scales realistically with cafeteria volume (base 0.6h/day + volume factor)
        const dailyHoursOptimizable = 0.6 + (diners / 1000) * 1.1;
        const annualHoursOptimizable = Math.round(OPERATING_DAYS_PER_YEAR * dailyHoursOptimizable);

        if (savingsDisplay) {
            savingsDisplay.textContent = `$${numberFormatter.format(Math.round(projectedSavings))} USD`;
        }
        if (formulaNote) {
            formulaNote.textContent = `Base: ${OPERATING_DAYS_PER_YEAR} días operativos · reducción proyectada del ${reductionPctLabel}% sobre la merma estimada.`;
        }
        if (budgetDisplay) {
            budgetDisplay.textContent = `$${numberFormatter.format(Math.round(annualBudget))} USD`;
        }
        if (wasteCostDisplay) {
            wasteCostDisplay.textContent = `$${numberFormatter.format(Math.round(currentWasteCost))} USD`;
        }
        if (mealsDisplay) {
            mealsDisplay.textContent = `${numberFormatter.format(mealsAvoided)} raciones`;
        }
        if (hoursDisplay) {
            hoursDisplay.textContent = `${numberFormatter.format(annualHoursOptimizable)} hrs / año`;
        }
    }

    if (calcDiners && calcMealCost && calcWaste) {
        [calcDiners, calcMealCost, calcWaste].forEach((input) => {
            input.addEventListener('input', updateSimulator);
        });

        scenarioButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const rate = parseFloat(btn.getAttribute('data-reduction'));
                if (!Number.isNaN(rate)) {
                    selectedReductionRate = rate;
                    scenarioButtons.forEach((other) => {
                        const active = other === btn;
                        other.classList.toggle('is-active', active);
                        other.setAttribute('aria-pressed', String(active));
                    });
                    updateSimulator();
                }
            });
        });

        updateSimulator();
    }

    if (btnTransferRoi) {
        btnTransferRoi.addEventListener('click', () => {
            const diners = calcDiners ? parseInt(calcDiners.value, 10) : 400;
            const mealCost = calcMealCost ? parseFloat(calcMealCost.value) : 5.5;
            const wastePct = calcWaste ? parseInt(calcWaste.value, 10) : 18;
            const reductionPct = Math.round(selectedReductionRate * 100);
            const savingsText = savingsDisplay ? savingsDisplay.textContent : '';

            const leadDiners = document.getElementById('lead-diners');
            const leadMessage = document.getElementById('lead-mensaje');
            const contactSection = document.getElementById('contact');

            if (leadDiners) {
                if (diners < 150) {
                    leadDiners.value = 'Menos de 150 comensales';
                } else if (diners <= 500) {
                    leadDiners.value = '150 a 500 comensales';
                } else if (diners <= 1500) {
                    leadDiners.value = '500 a 1,500 comensales';
                } else {
                    leadDiners.value = 'Más de 1,500 comensales (Multi-Sede)';
                }
            }

            if (leadMessage) {
                leadMessage.value = `Hola equipo de TicMeal, simulamos un escenario para ${numberFormatter.format(diners)} comensales diarios (costo por ración $${currencyFormatter.format(mealCost)} USD, merma estimada ${wastePct}%, escenario de reducción ${reductionPct}% → ahorro proyectado ${savingsText}/año). Nos gustaría coordinar una demostración para evaluar la plataforma en nuestra operación.`;
            }

            if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth' });
                const nameInput = document.getElementById('lead-nombre');
                if (nameInput) {
                    setTimeout(() => nameInput.focus(), 450);
                }
            }
        });
    }

    /* ======================================================================
       3. STICKY HEADER & MOBILE NAVIGATION DRAWER
       ====================================================================== */
    const siteHeader = document.getElementById('site-header');
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navOverlay = document.getElementById('nav-overlay');

    function handleHeaderScroll() {
        if (!siteHeader) return;
        siteHeader.classList.toggle('is-scrolled', window.scrollY > 24);
    }
    window.addEventListener('scroll', handleHeaderScroll, { passive: true });
    handleHeaderScroll();

    function setMobileMenuState(isOpen) {
        if (!navToggle || !navMenu) return;
        navMenu.classList.toggle('is-open', isOpen);
        navToggle.classList.toggle('is-open', isOpen);
        navToggle.setAttribute('aria-expanded', String(isOpen));
        navToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
        if (navOverlay) {
            navOverlay.classList.toggle('is-open', isOpen);
            navOverlay.setAttribute('aria-hidden', String(!isOpen));
        }
        document.body.style.overflow = isOpen ? 'hidden' : '';
    }

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            const willOpen = !navMenu.classList.contains('is-open');
            setMobileMenuState(willOpen);
        });

        if (navOverlay) {
            navOverlay.addEventListener('click', () => setMobileMenuState(false));
        }

        navMenu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                if (navMenu.classList.contains('is-open')) {
                    setMobileMenuState(false);
                }
            });
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
                setMobileMenuState(false);
                navToggle.focus();
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth >= 1024 && navMenu.classList.contains('is-open')) {
                setMobileMenuState(false);
            }
        });
    }

    /* ======================================================================
       4. ACTIVE SECTION SCROLLSPY FOR DESKTOP NAV
       ====================================================================== */
    const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
    const observedSections = navLinks
        .map((link) => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    if ('IntersectionObserver' in window && observedSections.length) {
        const spyObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const activeId = `#${entry.target.id}`;
                        navLinks.forEach((link) => {
                            link.classList.toggle('is-current', link.getAttribute('href') === activeId);
                        });
                    }
                });
            },
            {
                rootMargin: '-25% 0px -60% 0px',
                threshold: 0
            }
        );

        observedSections.forEach((section) => spyObserver.observe(section));
    }

    /* ======================================================================
       5. PROGRESSIVE ON-SCROLL REVEAL (RESPECTS REDUCED MOTION)
       ====================================================================== */
    const revealItems = document.querySelectorAll('.reveal');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReducedMotion && 'IntersectionObserver' in window && revealItems.length) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.1,
                rootMargin: '0px 0px -32px 0px'
            }
        );

        revealItems.forEach((item) => revealObserver.observe(item));
    } else {
        revealItems.forEach((item) => item.classList.add('is-visible'));
    }

    /* ======================================================================
       6. LEAD FORM SUBMISSION UX (PRESERVES FORMSPREE FLOW)
       ====================================================================== */
    const leadForm = document.getElementById('b2b-lead-form');
    const submitBtn = document.getElementById('lead-submit-btn');
    const initialSubmitHtml = submitBtn ? submitBtn.innerHTML : '';

    if (leadForm && submitBtn) {
        leadForm.addEventListener('submit', () => {
            submitBtn.disabled = true;
            submitBtn.innerHTML = `
                <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
                </svg>
                <span>Enviando solicitud...</span>
            `;
        });

        // Restore submit button state if user returns via browser back-forward cache
        window.addEventListener('pageshow', (event) => {
            if (event.persisted) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = initialSubmitHtml;
            }
        });
    }
});
