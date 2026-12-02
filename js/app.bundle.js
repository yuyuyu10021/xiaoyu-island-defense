/**
 * 《小鱼岛守卫战 · Word Knight》离线单包脚本（兼容 file:/// 直开与 http:// 访问）
 * 由 build_bundle.mjs 从 ESM 源码自动合包生成，请勿手工修改本文件。
 */
(function () {
  'use strict';
  // ==================== vendor/ts-fsrs/index.mjs ====================
  const __tsFsrs = (function () {
var State = /* @__PURE__ */ ((State2) => {
  State2[State2["New"] = 0] = "New";
  State2[State2["Learning"] = 1] = "Learning";
  State2[State2["Review"] = 2] = "Review";
  State2[State2["Relearning"] = 3] = "Relearning";
  return State2;
})(State || {});
var Rating = /* @__PURE__ */ ((Rating2) => {
  Rating2[Rating2["Manual"] = 0] = "Manual";
  Rating2[Rating2["Again"] = 1] = "Again";
  Rating2[Rating2["Hard"] = 2] = "Hard";
  Rating2[Rating2["Good"] = 3] = "Good";
  Rating2[Rating2["Easy"] = 4] = "Easy";
  return Rating2;
})(Rating || {});

class TypeConvert {
  static card(card) {
    return {
      ...card,
      state: TypeConvert.state(card.state),
      due: TypeConvert.time(card.due),
      last_review: card.last_review ? TypeConvert.time(card.last_review) : void 0
    };
  }
  static rating(value) {
    if (typeof value === "string") {
      const firstLetter = value.charAt(0).toUpperCase();
      const restOfString = value.slice(1).toLowerCase();
      const ret = Rating[`${firstLetter}${restOfString}`];
      if (ret === void 0) {
        throw new Error(`Invalid rating:[${value}]`);
      }
      return ret;
    } else if (typeof value === "number") {
      return value;
    }
    throw new Error(`Invalid rating:[${value}]`);
  }
  static state(value) {
    if (typeof value === "string") {
      const firstLetter = value.charAt(0).toUpperCase();
      const restOfString = value.slice(1).toLowerCase();
      const ret = State[`${firstLetter}${restOfString}`];
      if (ret === void 0) {
        throw new Error(`Invalid state:[${value}]`);
      }
      return ret;
    } else if (typeof value === "number") {
      return value;
    }
    throw new Error(`Invalid state:[${value}]`);
  }
  static time(value) {
    const date = new Date(value);
    if (typeof value === "object" && value !== null && !Number.isNaN(Date.parse(value) || +date)) {
      return date;
    } else if (typeof value === "string") {
      const timestamp = Date.parse(value);
      if (!Number.isNaN(timestamp)) {
        return new Date(timestamp);
      } else {
        throw new Error(`Invalid date:[${value}]`);
      }
    } else if (typeof value === "number") {
      return new Date(value);
    }
    throw new Error(`Invalid date:[${value}]`);
  }
  static review_log(log) {
    return {
      ...log,
      due: TypeConvert.time(log.due),
      rating: TypeConvert.rating(log.rating),
      state: TypeConvert.state(log.state),
      review: TypeConvert.time(log.review)
    };
  }
}

Date.prototype.scheduler = function(t, isDay) {
  return date_scheduler(this, t, isDay);
};
Date.prototype.diff = function(pre, unit) {
  return date_diff(this, pre, unit);
};
Date.prototype.format = function() {
  return formatDate(this);
};
Date.prototype.dueFormat = function(last_review, unit, timeUnit) {
  return show_diff_message(this, last_review, unit, timeUnit);
};
function date_scheduler(now, t, isDay) {
  return new Date(
    isDay ? TypeConvert.time(now).getTime() + t * 24 * 60 * 60 * 1e3 : TypeConvert.time(now).getTime() + t * 60 * 1e3
  );
}
function date_diff(now, pre, unit) {
  if (!now || !pre) {
    throw new Error("Invalid date");
  }
  const diff = TypeConvert.time(now).getTime() - TypeConvert.time(pre).getTime();
  let r = 0;
  switch (unit) {
    case "days":
      r = Math.floor(diff / (24 * 60 * 60 * 1e3));
      break;
    case "minutes":
      r = Math.floor(diff / (60 * 1e3));
      break;
  }
  return r;
}
function formatDate(dateInput) {
  const date = TypeConvert.time(dateInput);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  return `${year}-${padZero(month)}-${padZero(day)} ${padZero(hours)}:${padZero(
    minutes
  )}:${padZero(seconds)}`;
}
function padZero(num) {
  return num < 10 ? `0${num}` : `${num}`;
}
const TIMEUNIT = [60, 60, 24, 31, 12];
const TIMEUNITFORMAT = ["second", "min", "hour", "day", "month", "year"];
function show_diff_message(due, last_review, unit, timeUnit = TIMEUNITFORMAT) {
  due = TypeConvert.time(due);
  last_review = TypeConvert.time(last_review);
  if (timeUnit.length !== TIMEUNITFORMAT.length) {
    timeUnit = TIMEUNITFORMAT;
  }
  let diff = due.getTime() - last_review.getTime();
  let i = 0;
  diff /= 1e3;
  for (i = 0; i < TIMEUNIT.length; i++) {
    if (diff < TIMEUNIT[i]) {
      break;
    } else {
      diff /= TIMEUNIT[i];
    }
  }
  return `${Math.floor(diff)}${unit ? timeUnit[i] : ""}`;
}
function fixDate(value) {
  return TypeConvert.time(value);
}
function fixState(value) {
  return TypeConvert.state(value);
}
function fixRating(value) {
  return TypeConvert.rating(value);
}
const Grades = Object.freeze([
  Rating.Again,
  Rating.Hard,
  Rating.Good,
  Rating.Easy
]);
const FUZZ_RANGES = [
  {
    start: 2.5,
    end: 7,
    factor: 0.15
  },
  {
    start: 7,
    end: 20,
    factor: 0.1
  },
  {
    start: 20,
    end: Infinity,
    factor: 0.05
  }
];
function get_fuzz_range(interval, elapsed_days, maximum_interval) {
  let delta = 1;
  for (const range of FUZZ_RANGES) {
    delta += range.factor * Math.max(Math.min(interval, range.end) - range.start, 0);
  }
  interval = Math.min(interval, maximum_interval);
  let min_ivl = Math.max(2, Math.round(interval - delta));
  const max_ivl = Math.min(Math.round(interval + delta), maximum_interval);
  if (interval > elapsed_days) {
    min_ivl = Math.max(min_ivl, elapsed_days + 1);
  }
  min_ivl = Math.min(min_ivl, max_ivl);
  return { min_ivl, max_ivl };
}
function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
function dateDiffInDays(last, cur) {
  const utc1 = Date.UTC(
    last.getUTCFullYear(),
    last.getUTCMonth(),
    last.getUTCDate()
  );
  const utc2 = Date.UTC(
    cur.getUTCFullYear(),
    cur.getUTCMonth(),
    cur.getUTCDate()
  );
  return Math.floor(
    (utc2 - utc1) / 864e5
    /** 1000 * 60 * 60 * 24*/
  );
}

const ConvertStepUnitToMinutes = (step) => {
  const unit = step.slice(-1);
  const value = parseInt(step.slice(0, -1), 10);
  if (Number.isNaN(value) || !Number.isFinite(value) || value < 0) {
    throw new Error(`Invalid step value: ${step}`);
  }
  switch (unit) {
    case "m":
      return value;
    case "h":
      return value * 60;
    case "d":
      return value * 1440;
    default:
      throw new Error(`Invalid step unit: ${step}, expected m/h/d`);
  }
};
const BasicLearningStepsStrategy = (params, state, cur_step) => {
  const learning_steps = state === State.Relearning || state === State.Review ? params.relearning_steps : params.learning_steps;
  const steps_length = learning_steps.length;
  if (steps_length === 0 || cur_step >= steps_length) return {};
  const firstStep = learning_steps[0];
  const toMinutes = ConvertStepUnitToMinutes;
  const getAgainInterval = () => {
    return toMinutes(firstStep);
  };
  const getHardInterval = () => {
    if (steps_length === 1) return Math.round(toMinutes(firstStep) * 1.5);
    const nextStep = learning_steps[1];
    return Math.round((toMinutes(firstStep) + toMinutes(nextStep)) / 2);
  };
  const getStepInfo = (index) => {
    if (index < 0 || index >= steps_length) {
      return null;
    } else {
      return learning_steps[index];
    }
  };
  const getGoodMinutes = (step) => {
    return toMinutes(step);
  };
  const result = {};
  const step_info = getStepInfo(Math.max(0, cur_step));
  if (state === State.Review) {
    result[Rating.Again] = {
      scheduled_minutes: toMinutes(step_info),
      next_step: 0
    };
    return result;
  } else {
    result[Rating.Again] = {
      scheduled_minutes: getAgainInterval(),
      next_step: 0
    };
    result[Rating.Hard] = {
      scheduled_minutes: getHardInterval(),
      next_step: cur_step
    };
    const next_info = getStepInfo(cur_step + 1);
    if (next_info) {
      const nextMin = getGoodMinutes(next_info);
      if (nextMin) {
        result[Rating.Good] = {
          scheduled_minutes: Math.round(nextMin),
          next_step: cur_step + 1
        };
      }
    }
  }
  return result;
};

function DefaultInitSeedStrategy() {
  const time = this.review_time.getTime();
  const reps = this.current.reps;
  const mul = this.current.difficulty * this.current.stability;
  return `${time}_${reps}_${mul}`;
}
function GenSeedStrategyWithCardId(card_id_field) {
  return function() {
    const card_id = Reflect.get(this.current, card_id_field) ?? 0;
    const reps = this.current.reps;
    return String(card_id + reps || 0);
  };
}

var StrategyMode = /* @__PURE__ */ ((StrategyMode2) => {
  StrategyMode2["SCHEDULER"] = "Scheduler";
  StrategyMode2["LEARNING_STEPS"] = "LearningSteps";
  StrategyMode2["SEED"] = "Seed";
  return StrategyMode2;
})(StrategyMode || {});

class AbstractScheduler {
  last;
  current;
  review_time;
  next = /* @__PURE__ */ new Map();
  algorithm;
  strategies;
  elapsed_days = 0;
  // init
  constructor(card, now, algorithm, strategies) {
    this.algorithm = algorithm;
    this.last = TypeConvert.card(card);
    this.current = TypeConvert.card(card);
    this.review_time = TypeConvert.time(now);
    this.strategies = strategies;
    this.init();
  }
  checkGrade(grade) {
    if (!Number.isFinite(grade) || grade < 0 || grade > 4) {
      throw new Error(`Invalid grade "${grade}",expected 1-4`);
    }
  }
  init() {
    const { state, last_review } = this.current;
    let interval = 0;
    if (state !== State.New && last_review) {
      interval = dateDiffInDays(last_review, this.review_time);
    }
    this.current.last_review = this.review_time;
    this.elapsed_days = interval;
    this.current.elapsed_days = interval;
    this.current.reps += 1;
    let seed_strategy = DefaultInitSeedStrategy;
    if (this.strategies) {
      const custom_strategy = this.strategies.get(StrategyMode.SEED);
      if (custom_strategy) {
        seed_strategy = custom_strategy;
      }
    }
    this.algorithm.seed = seed_strategy.call(this);
  }
  preview() {
    return {
      [Rating.Again]: this.review(Rating.Again),
      [Rating.Hard]: this.review(Rating.Hard),
      [Rating.Good]: this.review(Rating.Good),
      [Rating.Easy]: this.review(Rating.Easy),
      [Symbol.iterator]: this.previewIterator.bind(this)
    };
  }
  *previewIterator() {
    for (const grade of Grades) {
      yield this.review(grade);
    }
  }
  review(grade) {
    const { state } = this.last;
    let item;
    this.checkGrade(grade);
    switch (state) {
      case State.New:
        item = this.newState(grade);
        break;
      case State.Learning:
      case State.Relearning:
        item = this.learningState(grade);
        break;
      case State.Review:
        item = this.reviewState(grade);
        break;
    }
    return item;
  }
  buildLog(rating) {
    const { last_review, due, elapsed_days } = this.last;
    return {
      rating,
      state: this.current.state,
      due: last_review || due,
      stability: this.current.stability,
      difficulty: this.current.difficulty,
      elapsed_days: this.elapsed_days,
      last_elapsed_days: elapsed_days,
      scheduled_days: this.current.scheduled_days,
      learning_steps: this.current.learning_steps,
      review: this.review_time
    };
  }
}

class Alea {
  c;
  s0;
  s1;
  s2;
  constructor(seed) {
    const mash = Mash();
    this.c = 1;
    this.s0 = mash(" ");
    this.s1 = mash(" ");
    this.s2 = mash(" ");
    if (seed == null) seed = Date.now();
    this.s0 -= mash(seed);
    if (this.s0 < 0) this.s0 += 1;
    this.s1 -= mash(seed);
    if (this.s1 < 0) this.s1 += 1;
    this.s2 -= mash(seed);
    if (this.s2 < 0) this.s2 += 1;
  }
  next() {
    const t = 2091639 * this.s0 + this.c * 23283064365386963e-26;
    this.s0 = this.s1;
    this.s1 = this.s2;
    this.c = t | 0;
    this.s2 = t - this.c;
    return this.s2;
  }
  set state(state) {
    this.c = state.c;
    this.s0 = state.s0;
    this.s1 = state.s1;
    this.s2 = state.s2;
  }
  get state() {
    return {
      c: this.c,
      s0: this.s0,
      s1: this.s1,
      s2: this.s2
    };
  }
}
function Mash() {
  let n = 4022871197;
  return function mash(data) {
    data = String(data);
    for (let i = 0; i < data.length; i++) {
      n += data.charCodeAt(i);
      let h = 0.02519603282416938 * n;
      n = h >>> 0;
      h -= n;
      h *= n;
      n = h >>> 0;
      h -= n;
      n += h * 4294967296;
    }
    return (n >>> 0) * 23283064365386963e-26;
  };
}
function alea(seed) {
  const xg = new Alea(seed);
  const prng = () => xg.next();
  prng.int32 = () => xg.next() * 4294967296 | 0;
  prng.double = () => prng() + (prng() * 2097152 | 0) * 11102230246251565e-32;
  prng.state = () => xg.state;
  prng.importState = (state) => {
    xg.state = state;
    return prng;
  };
  return prng;
}

const version="5.2.3";

const default_request_retention = 0.9;
const default_maximum_interval = 36500;
const default_enable_fuzz = false;
const default_enable_short_term = true;
const default_learning_steps = Object.freeze([
  "1m",
  "10m"
]);
const default_relearning_steps = Object.freeze([
  "10m"
]);
const FSRSVersion = `v${version} using FSRS-6.0`;
const S_MIN = 1e-3;
const S_MAX = 36500;
const INIT_S_MAX = 100;
const FSRS5_DEFAULT_DECAY = 0.5;
const FSRS6_DEFAULT_DECAY = 0.1542;
const default_w = Object.freeze([
  0.212,
  1.2931,
  2.3065,
  8.2956,
  6.4133,
  0.8334,
  3.0194,
  1e-3,
  1.8722,
  0.1666,
  0.796,
  1.4835,
  0.0614,
  0.2629,
  1.6483,
  0.6014,
  1.8729,
  0.5425,
  0.0912,
  0.0658,
  FSRS6_DEFAULT_DECAY
]);
const W17_W18_Ceiling = 2;
const CLAMP_PARAMETERS = (w17_w18_ceiling, enable_short_term = default_enable_short_term) => [
  [S_MIN, INIT_S_MAX],
  [S_MIN, INIT_S_MAX],
  [S_MIN, INIT_S_MAX],
  [S_MIN, INIT_S_MAX],
  [1, 10],
  [1e-3, 4],
  [1e-3, 4],
  [1e-3, 0.75],
  [0, 4.5],
  [0, 0.8],
  [1e-3, 3.5],
  [1e-3, 5],
  [1e-3, 0.25],
  [1e-3, 0.9],
  [0, 4],
  [0, 1],
  [1, 6],
  [0, w17_w18_ceiling],
  [0, w17_w18_ceiling],
  [
    enable_short_term ? 0.01 : 0,
    0.8
  ],
  [0.1, 0.8]
];

const clipParameters = (parameters, numRelearningSteps, enableShortTerm = default_enable_short_term) => {
  let w17_w18_ceiling = W17_W18_Ceiling;
  if (Math.max(0, numRelearningSteps) > 1) {
    const value = -(Math.log(parameters[11]) + Math.log(Math.pow(2, parameters[13]) - 1) + parameters[14] * 0.3) / numRelearningSteps;
    w17_w18_ceiling = clamp(+value.toFixed(8), 0.01, 2);
  }
  const clip = CLAMP_PARAMETERS(w17_w18_ceiling, enableShortTerm).slice(
    0,
    parameters.length
  );
  return clip.map(
    ([min, max], index) => clamp(parameters[index] || 0, min, max)
  );
};
const checkParameters = (parameters) => {
  const invalid = parameters.find(
    (param) => !Number.isFinite(param) && !Number.isNaN(param)
  );
  if (invalid !== void 0) {
    throw Error(`Non-finite or NaN value in parameters ${parameters}`);
  } else if (![17, 19, 21].includes(parameters.length)) {
    throw Error(
      `Invalid parameter length: ${parameters.length}. Must be 17, 19 or 21 for FSRSv4, 5 and 6 respectively.`
    );
  }
  return parameters;
};
const migrateParameters = (parameters, numRelearningSteps = 0, enableShortTerm = default_enable_short_term) => {
  if (parameters === void 0) {
    return [...default_w];
  }
  switch (parameters.length) {
    case 21:
      return clipParameters(
        Array.from(parameters),
        numRelearningSteps,
        enableShortTerm
      );
    case 19:
      console.debug("[FSRS-6]auto fill w from 19 to 21 length");
      return clipParameters(
        Array.from(parameters),
        numRelearningSteps,
        enableShortTerm
      ).concat([0, FSRS5_DEFAULT_DECAY]);
    case 17: {
      const w = clipParameters(
        Array.from(parameters),
        numRelearningSteps,
        enableShortTerm
      );
      w[4] = +(w[5] * 2 + w[4]).toFixed(8);
      w[5] = +(Math.log(w[5] * 3 + 1) / 3).toFixed(8);
      w[6] = +(w[6] + 0.5).toFixed(8);
      console.debug("[FSRS-6]auto fill w from 17 to 21 length");
      return w.concat([0, 0, 0, FSRS5_DEFAULT_DECAY]);
    }
    default:
      console.warn("[FSRS]Invalid parameters length, using default parameters");
      return [...default_w];
  }
};
const generatorParameters = (props) => {
  const learning_steps = Array.isArray(props?.learning_steps) ? props.learning_steps : default_learning_steps;
  const relearning_steps = Array.isArray(props?.relearning_steps) ? props.relearning_steps : default_relearning_steps;
  const enable_short_term = props?.enable_short_term ?? default_enable_short_term;
  const w = migrateParameters(
    props?.w,
    relearning_steps.length,
    enable_short_term
  );
  return {
    request_retention: props?.request_retention || default_request_retention,
    maximum_interval: props?.maximum_interval || default_maximum_interval,
    w,
    enable_fuzz: props?.enable_fuzz ?? default_enable_fuzz,
    enable_short_term,
    learning_steps,
    relearning_steps
  };
};
function createEmptyCard(now, afterHandler) {
  const emptyCard = {
    due: now ? TypeConvert.time(now) : /* @__PURE__ */ new Date(),
    stability: 0,
    difficulty: 0,
    elapsed_days: 0,
    scheduled_days: 0,
    reps: 0,
    lapses: 0,
    learning_steps: 0,
    state: State.New,
    last_review: void 0
  };
  if (afterHandler && typeof afterHandler === "function") {
    return afterHandler(emptyCard);
  } else {
    return emptyCard;
  }
}

const computeDecayFactor = (decayOrParams) => {
  const decay = typeof decayOrParams === "number" ? -decayOrParams : -decayOrParams[20];
  const factor = Math.exp(Math.pow(decay, -1) * Math.log(0.9)) - 1;
  return { decay, factor: +factor.toFixed(8) };
};
function forgetting_curve(decayOrParams, elapsed_days, stability) {
  const { decay, factor } = computeDecayFactor(decayOrParams);
  return +Math.pow(1 + factor * elapsed_days / stability, decay).toFixed(8);
}
class FSRSAlgorithm {
  param;
  intervalModifier;
  _seed;
  constructor(params) {
    this.param = new Proxy(
      generatorParameters(params),
      this.params_handler_proxy()
    );
    this.intervalModifier = this.calculate_interval_modifier(
      this.param.request_retention
    );
    this.forgetting_curve = forgetting_curve.bind(this, this.param.w);
  }
  get interval_modifier() {
    return this.intervalModifier;
  }
  set seed(seed) {
    this._seed = seed;
  }
  /**
   * @see https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm#fsrs-5
   *
   * The formula used is: $$I(r,s) = (r^{\frac{1}{DECAY}} - 1) / FACTOR \times s$$
   * @param request_retention 0<request_retention<=1,Requested retention rate
   * @throws {Error} Requested retention rate should be in the range (0,1]
   */
  calculate_interval_modifier(request_retention) {
    if (request_retention <= 0 || request_retention > 1) {
      throw new Error("Requested retention rate should be in the range (0,1]");
    }
    const { decay, factor } = computeDecayFactor(this.param.w);
    return +((Math.pow(request_retention, 1 / decay) - 1) / factor).toFixed(8);
  }
  /**
   * Get the parameters of the algorithm.
   */
  get parameters() {
    return this.param;
  }
  /**
   * Set the parameters of the algorithm.
   * @param params Partial<FSRSParameters>
   */
  set parameters(params) {
    this.update_parameters(params);
  }
  params_handler_proxy() {
    const _this = this;
    return {
      set: function(target, prop, value) {
        if (prop === "request_retention" && Number.isFinite(value)) {
          _this.intervalModifier = _this.calculate_interval_modifier(
            Number(value)
          );
        } else if (prop === "w") {
          value = migrateParameters(
            value,
            target.relearning_steps.length,
            target.enable_short_term
          );
          _this.forgetting_curve = forgetting_curve.bind(this, value);
          _this.intervalModifier = _this.calculate_interval_modifier(
            Number(target.request_retention)
          );
        }
        Reflect.set(target, prop, value);
        return true;
      }
    };
  }
  update_parameters(params) {
    const _params = generatorParameters(params);
    for (const key in _params) {
      const paramKey = key;
      this.param[paramKey] = _params[paramKey];
    }
  }
  /**
     * The formula used is :
     * $$ S_0(G) = w_{G-1}$$
     * $$S_0 = \max \lbrace S_0,0.1\rbrace $$
  
     * @param g Grade (rating at Anki) [1.again,2.hard,3.good,4.easy]
     * @return Stability (interval when R=90%)
     */
  init_stability(g) {
    return Math.max(this.param.w[g - 1], 0.1);
  }
  /**
   * The formula used is :
   * $$D_0(G) = w_4 - e^{(G-1) \cdot w_5} + 1 $$
   * $$D_0 = \min \lbrace \max \lbrace D_0(G),1 \rbrace,10 \rbrace$$
   * where the $$D_0(1)=w_4$$ when the first rating is good.
   *
   * @param {Grade} g Grade (rating at Anki) [1.again,2.hard,3.good,4.easy]
   * @return {number} Difficulty $$D \in [1,10]$$
   */
  init_difficulty(g) {
    const d = this.param.w[4] - Math.exp((g - 1) * this.param.w[5]) + 1;
    return +d.toFixed(8);
  }
  /**
   * If fuzzing is disabled or ivl is less than 2.5, it returns the original interval.
   * @param {number} ivl - The interval to be fuzzed.
   * @param {number} elapsed_days t days since the last review
   * @return {number} - The fuzzed interval.
   **/
  apply_fuzz(ivl, elapsed_days) {
    if (!this.param.enable_fuzz || ivl < 2.5) return Math.round(ivl);
    const generator = alea(this._seed);
    const fuzz_factor = generator();
    const { min_ivl, max_ivl } = get_fuzz_range(
      ivl,
      elapsed_days,
      this.param.maximum_interval
    );
    return Math.floor(fuzz_factor * (max_ivl - min_ivl + 1) + min_ivl);
  }
  /**
   *   @see The formula used is : {@link FSRSAlgorithm.calculate_interval_modifier}
   *   @param {number} s - Stability (interval when R=90%)
   *   @param {number} elapsed_days t days since the last review
   */
  next_interval(s, elapsed_days) {
    const newInterval = Math.min(
      Math.max(1, Math.round(s * this.intervalModifier)),
      this.param.maximum_interval
    );
    return this.apply_fuzz(newInterval, elapsed_days);
  }
  /**
   * @see https://github.com/open-spaced-repetition/fsrs4anki/issues/697
   */
  linear_damping(delta_d, old_d) {
    return +(delta_d * (10 - old_d) / 9).toFixed(8);
  }
  /**
   * The formula used is :
   * $$\text{delta}_d = -w_6 \cdot (g - 3)$$
   * $$\text{next}_d = D + \text{linear damping}(\text{delta}_d , D)$$
   * $$D^\prime(D,R) = w_7 \cdot D_0(4) +(1 - w_7) \cdot \text{next}_d$$
   * @param {number} d Difficulty $$D \in [1,10]$$
   * @param {Grade} g Grade (rating at Anki) [1.again,2.hard,3.good,4.easy]
   * @return {number} $$\text{next}_D$$
   */
  next_difficulty(d, g) {
    const delta_d = -this.param.w[6] * (g - 3);
    const next_d = d + this.linear_damping(delta_d, d);
    return clamp(
      this.mean_reversion(this.init_difficulty(Rating.Easy), next_d),
      1,
      10
    );
  }
  /**
   * The formula used is :
   * $$w_7 \cdot \text{init} +(1 - w_7) \cdot \text{current}$$
   * @param {number} init $$w_2 : D_0(3) = w_2 + (R-2) \cdot w_3= w_2$$
   * @param {number} current $$D - w_6 \cdot (R - 2)$$
   * @return {number} difficulty
   */
  mean_reversion(init, current) {
    return +(this.param.w[7] * init + (1 - this.param.w[7]) * current).toFixed(
      8
    );
  }
  /**
   * The formula used is :
   * $$S^\prime_r(D,S,R,G) = S\cdot(e^{w_8}\cdot (11-D)\cdot S^{-w_9}\cdot(e^{w_{10}\cdot(1-R)}-1)\cdot w_{15}(\text{if} G=2) \cdot w_{16}(\text{if} G=4)+1)$$
   * @param {number} d Difficulty D \in [1,10]
   * @param {number} s Stability (interval when R=90%)
   * @param {number} r Retrievability (probability of recall)
   * @param {Grade} g Grade (Rating[0.again,1.hard,2.good,3.easy])
   * @return {number} S^\prime_r new stability after recall
   */
  next_recall_stability(d, s, r, g) {
    const hard_penalty = Rating.Hard === g ? this.param.w[15] : 1;
    const easy_bound = Rating.Easy === g ? this.param.w[16] : 1;
    return +clamp(
      s * (1 + Math.exp(this.param.w[8]) * (11 - d) * Math.pow(s, -this.param.w[9]) * (Math.exp((1 - r) * this.param.w[10]) - 1) * hard_penalty * easy_bound),
      S_MIN,
      36500
    ).toFixed(8);
  }
  /**
   * The formula used is :
   * $$S^\prime_f(D,S,R) = w_{11}\cdot D^{-w_{12}}\cdot ((S+1)^{w_{13}}-1) \cdot e^{w_{14}\cdot(1-R)}$$
   * enable_short_term = true : $$S^\prime_f \in \min \lbrace \max \lbrace S^\prime_f,0.01\rbrace, \frac{S}{e^{w_{17} \cdot w_{18}}} \rbrace$$
   * enable_short_term = false : $$S^\prime_f \in \min \lbrace \max \lbrace S^\prime_f,0.01\rbrace, S \rbrace$$
   * @param {number} d Difficulty D \in [1,10]
   * @param {number} s Stability (interval when R=90%)
   * @param {number} r Retrievability (probability of recall)
   * @return {number} S^\prime_f new stability after forgetting
   */
  next_forget_stability(d, s, r) {
    return +clamp(
      this.param.w[11] * Math.pow(d, -this.param.w[12]) * (Math.pow(s + 1, this.param.w[13]) - 1) * Math.exp((1 - r) * this.param.w[14]),
      S_MIN,
      36500
    ).toFixed(8);
  }
  /**
   * The formula used is :
   * $$S^\prime_s(S,G) = S \cdot e^{w_{17} \cdot (G-3+w_{18})}$$
   * @param {number} s Stability (interval when R=90%)
   * @param {Grade} g Grade (Rating[0.again,1.hard,2.good,3.easy])
   */
  next_short_term_stability(s, g) {
    const sinc = Math.pow(s, -this.param.w[19]) * Math.exp(this.param.w[17] * (g - 3 + this.param.w[18]));
    const maskedSinc = g >= 3 ? Math.max(sinc, 1) : sinc;
    return +clamp(s * maskedSinc, S_MIN, 36500).toFixed(8);
  }
  /**
   * The formula used is :
   * $$R(t,S) = (1 + \text{FACTOR} \times \frac{t}{9 \cdot S})^{\text{DECAY}}$$
   * @param {number} elapsed_days t days since the last review
   * @param {number} stability Stability (interval when R=90%)
   * @return {number} r Retrievability (probability of recall)
   */
  forgetting_curve;
  /**
   * Calculates the next state of memory based on the current state, time elapsed, and grade.
   *
   * @param memory_state - The current state of memory, which can be null.
   * @param t - The time elapsed since the last review.
   * @param {Rating} g Grade (Rating[0.Manual,1.Again,2.Hard,3.Good,4.Easy])
   * @returns The next state of memory with updated difficulty and stability.
   */
  next_state(memory_state, t, g) {
    const { difficulty: d, stability: s } = memory_state ?? {
      difficulty: 0,
      stability: 0
    };
    if (t < 0) {
      throw new Error(`Invalid delta_t "${t}"`);
    }
    if (g < 0 || g > 4) {
      throw new Error(`Invalid grade "${g}"`);
    }
    if (d === 0 && s === 0) {
      return {
        difficulty: clamp(this.init_difficulty(g), 1, 10),
        stability: this.init_stability(g)
      };
    }
    if (g === 0) {
      return {
        difficulty: d,
        stability: s
      };
    }
    if (d < 1 || s < S_MIN) {
      throw new Error(
        `Invalid memory state { difficulty: ${d}, stability: ${s} }`
      );
    }
    const r = this.forgetting_curve(t, s);
    const s_after_success = this.next_recall_stability(d, s, r, g);
    const s_after_fail = this.next_forget_stability(d, s, r);
    const s_after_short_term = this.next_short_term_stability(s, g);
    let new_s = s_after_success;
    if (g === 1) {
      let [w_17, w_18] = [0, 0];
      if (this.param.enable_short_term) {
        w_17 = this.param.w[17];
        w_18 = this.param.w[18];
      }
      const next_s_min = s / Math.exp(w_17 * w_18);
      new_s = clamp(+next_s_min.toFixed(8), S_MIN, s_after_fail);
    }
    if (t === 0 && this.param.enable_short_term) {
      new_s = s_after_short_term;
    }
    const new_d = this.next_difficulty(d, g);
    return { difficulty: new_d, stability: new_s };
  }
}

class BasicScheduler extends AbstractScheduler {
  learningStepsStrategy;
  constructor(card, now, algorithm, strategies) {
    super(card, now, algorithm, strategies);
    let learningStepStrategy = BasicLearningStepsStrategy;
    if (this.strategies) {
      const custom_strategy = this.strategies.get(StrategyMode.LEARNING_STEPS);
      if (custom_strategy) {
        learningStepStrategy = custom_strategy;
      }
    }
    this.learningStepsStrategy = learningStepStrategy;
  }
  getLearningInfo(card, grade) {
    const parameters = this.algorithm.parameters;
    card.learning_steps = card.learning_steps || 0;
    const steps_strategy = this.learningStepsStrategy(
      parameters,
      card.state,
      // In the original learning steps setup (Again = 5m, Hard = 10m, Good = FSRS),
      // not adding 1 can cause slight variations in the memory state’s ds.
      this.current.state === State.Learning && grade !== Rating.Again && grade !== Rating.Hard ? card.learning_steps + 1 : card.learning_steps
    );
    const scheduled_minutes = Math.max(
      0,
      steps_strategy[grade]?.scheduled_minutes ?? 0
    );
    const next_steps = Math.max(0, steps_strategy[grade]?.next_step ?? 0);
    return {
      scheduled_minutes,
      next_steps
    };
  }
  /**
   * @description This function applies the learning steps based on the current card's state and grade.
   */
  applyLearningSteps(nextCard, grade, to_state) {
    const { scheduled_minutes, next_steps } = this.getLearningInfo(
      this.current,
      grade
    );
    if (scheduled_minutes > 0 && scheduled_minutes < 1440) {
      nextCard.learning_steps = next_steps;
      nextCard.scheduled_days = 0;
      nextCard.state = to_state;
      nextCard.due = date_scheduler(
        this.review_time,
        Math.round(scheduled_minutes),
        false
        /** true:days false: minute */
      );
    } else {
      nextCard.state = State.Review;
      if (scheduled_minutes >= 1440) {
        nextCard.learning_steps = next_steps;
        nextCard.due = date_scheduler(
          this.review_time,
          Math.round(scheduled_minutes),
          false
          /** true:days false: minute */
        );
        nextCard.scheduled_days = Math.floor(scheduled_minutes / 1440);
      } else {
        nextCard.learning_steps = 0;
        const interval = this.algorithm.next_interval(
          nextCard.stability,
          this.elapsed_days
        );
        nextCard.scheduled_days = interval;
        nextCard.due = date_scheduler(this.review_time, interval, true);
      }
    }
  }
  newState(grade) {
    const exist = this.next.get(grade);
    if (exist) {
      return exist;
    }
    const next = TypeConvert.card(this.current);
    next.difficulty = clamp(this.algorithm.init_difficulty(grade), 1, 10);
    next.stability = this.algorithm.init_stability(grade);
    this.applyLearningSteps(next, grade, State.Learning);
    const item = {
      card: next,
      log: this.buildLog(grade)
    };
    this.next.set(grade, item);
    return item;
  }
  learningState(grade) {
    const exist = this.next.get(grade);
    if (exist) {
      return exist;
    }
    const { state, difficulty, stability } = this.last;
    const next = TypeConvert.card(this.current);
    next.difficulty = this.algorithm.next_difficulty(difficulty, grade);
    next.stability = this.algorithm.next_short_term_stability(stability, grade);
    this.applyLearningSteps(
      next,
      grade,
      state
      /** Learning or Relearning */
    );
    const item = {
      card: next,
      log: this.buildLog(grade)
    };
    this.next.set(grade, item);
    return item;
  }
  reviewState(grade) {
    const exist = this.next.get(grade);
    if (exist) {
      return exist;
    }
    const interval = this.elapsed_days;
    const { difficulty, stability } = this.last;
    const retrievability = this.algorithm.forgetting_curve(interval, stability);
    const next_again = TypeConvert.card(this.current);
    const next_hard = TypeConvert.card(this.current);
    const next_good = TypeConvert.card(this.current);
    const next_easy = TypeConvert.card(this.current);
    this.next_ds(
      next_again,
      next_hard,
      next_good,
      next_easy,
      difficulty,
      stability,
      retrievability
    );
    this.next_interval(next_hard, next_good, next_easy, interval);
    this.next_state(next_hard, next_good, next_easy);
    this.applyLearningSteps(next_again, Rating.Again, State.Relearning);
    next_again.lapses += 1;
    const item_again = {
      card: next_again,
      log: this.buildLog(Rating.Again)
    };
    const item_hard = {
      card: next_hard,
      log: super.buildLog(Rating.Hard)
    };
    const item_good = {
      card: next_good,
      log: super.buildLog(Rating.Good)
    };
    const item_easy = {
      card: next_easy,
      log: super.buildLog(Rating.Easy)
    };
    this.next.set(Rating.Again, item_again);
    this.next.set(Rating.Hard, item_hard);
    this.next.set(Rating.Good, item_good);
    this.next.set(Rating.Easy, item_easy);
    return this.next.get(grade);
  }
  /**
   * Review next_ds
   */
  next_ds(next_again, next_hard, next_good, next_easy, difficulty, stability, retrievability) {
    next_again.difficulty = this.algorithm.next_difficulty(
      difficulty,
      Rating.Again
    );
    const nextSMin = stability / Math.exp(
      this.algorithm.parameters.w[17] * this.algorithm.parameters.w[18]
    );
    const s_after_fail = this.algorithm.next_forget_stability(
      difficulty,
      stability,
      retrievability
    );
    next_again.stability = clamp(+nextSMin.toFixed(8), S_MIN, s_after_fail);
    next_hard.difficulty = this.algorithm.next_difficulty(
      difficulty,
      Rating.Hard
    );
    next_hard.stability = this.algorithm.next_recall_stability(
      difficulty,
      stability,
      retrievability,
      Rating.Hard
    );
    next_good.difficulty = this.algorithm.next_difficulty(
      difficulty,
      Rating.Good
    );
    next_good.stability = this.algorithm.next_recall_stability(
      difficulty,
      stability,
      retrievability,
      Rating.Good
    );
    next_easy.difficulty = this.algorithm.next_difficulty(
      difficulty,
      Rating.Easy
    );
    next_easy.stability = this.algorithm.next_recall_stability(
      difficulty,
      stability,
      retrievability,
      Rating.Easy
    );
  }
  /**
   * Review next_interval
   */
  next_interval(next_hard, next_good, next_easy, interval) {
    let hard_interval, good_interval;
    hard_interval = this.algorithm.next_interval(next_hard.stability, interval);
    good_interval = this.algorithm.next_interval(next_good.stability, interval);
    hard_interval = Math.min(hard_interval, good_interval);
    good_interval = Math.max(good_interval, hard_interval + 1);
    const easy_interval = Math.max(
      this.algorithm.next_interval(next_easy.stability, interval),
      good_interval + 1
    );
    next_hard.scheduled_days = hard_interval;
    next_hard.due = date_scheduler(this.review_time, hard_interval, true);
    next_good.scheduled_days = good_interval;
    next_good.due = date_scheduler(this.review_time, good_interval, true);
    next_easy.scheduled_days = easy_interval;
    next_easy.due = date_scheduler(this.review_time, easy_interval, true);
  }
  /**
   * Review next_state
   */
  next_state(next_hard, next_good, next_easy) {
    next_hard.state = State.Review;
    next_hard.learning_steps = 0;
    next_good.state = State.Review;
    next_good.learning_steps = 0;
    next_easy.state = State.Review;
    next_easy.learning_steps = 0;
  }
}

class LongTermScheduler extends AbstractScheduler {
  newState(grade) {
    const exist = this.next.get(grade);
    if (exist) {
      return exist;
    }
    this.current.scheduled_days = 0;
    this.current.elapsed_days = 0;
    const next_again = TypeConvert.card(this.current);
    const next_hard = TypeConvert.card(this.current);
    const next_good = TypeConvert.card(this.current);
    const next_easy = TypeConvert.card(this.current);
    this.init_ds(next_again, next_hard, next_good, next_easy);
    const first_interval = 0;
    this.next_interval(
      next_again,
      next_hard,
      next_good,
      next_easy,
      first_interval
    );
    this.next_state(next_again, next_hard, next_good, next_easy);
    this.update_next(next_again, next_hard, next_good, next_easy);
    return this.next.get(grade);
  }
  init_ds(next_again, next_hard, next_good, next_easy) {
    next_again.difficulty = clamp(
      this.algorithm.init_difficulty(Rating.Again),
      1,
      10
    );
    next_again.stability = this.algorithm.init_stability(Rating.Again);
    next_hard.difficulty = clamp(
      this.algorithm.init_difficulty(Rating.Hard),
      1,
      10
    );
    next_hard.stability = this.algorithm.init_stability(Rating.Hard);
    next_good.difficulty = clamp(
      this.algorithm.init_difficulty(Rating.Good),
      1,
      10
    );
    next_good.stability = this.algorithm.init_stability(Rating.Good);
    next_easy.difficulty = clamp(
      this.algorithm.init_difficulty(Rating.Easy),
      1,
      10
    );
    next_easy.stability = this.algorithm.init_stability(Rating.Easy);
  }
  /**
   * @see https://github.com/open-spaced-repetition/ts-fsrs/issues/98#issuecomment-2241923194
   */
  learningState(grade) {
    return this.reviewState(grade);
  }
  reviewState(grade) {
    const exist = this.next.get(grade);
    if (exist) {
      return exist;
    }
    const interval = this.elapsed_days;
    const { difficulty, stability } = this.last;
    const retrievability = this.algorithm.forgetting_curve(interval, stability);
    const next_again = TypeConvert.card(this.current);
    const next_hard = TypeConvert.card(this.current);
    const next_good = TypeConvert.card(this.current);
    const next_easy = TypeConvert.card(this.current);
    this.next_ds(
      next_again,
      next_hard,
      next_good,
      next_easy,
      difficulty,
      stability,
      retrievability
    );
    this.next_interval(next_again, next_hard, next_good, next_easy, interval);
    this.next_state(next_again, next_hard, next_good, next_easy);
    next_again.lapses += 1;
    this.update_next(next_again, next_hard, next_good, next_easy);
    return this.next.get(grade);
  }
  /**
   * Review next_ds
   */
  next_ds(next_again, next_hard, next_good, next_easy, difficulty, stability, retrievability) {
    next_again.difficulty = this.algorithm.next_difficulty(
      difficulty,
      Rating.Again
    );
    const s_after_fail = this.algorithm.next_forget_stability(
      difficulty,
      stability,
      retrievability
    );
    next_again.stability = clamp(stability, S_MIN, s_after_fail);
    next_hard.difficulty = this.algorithm.next_difficulty(
      difficulty,
      Rating.Hard
    );
    next_hard.stability = this.algorithm.next_recall_stability(
      difficulty,
      stability,
      retrievability,
      Rating.Hard
    );
    next_good.difficulty = this.algorithm.next_difficulty(
      difficulty,
      Rating.Good
    );
    next_good.stability = this.algorithm.next_recall_stability(
      difficulty,
      stability,
      retrievability,
      Rating.Good
    );
    next_easy.difficulty = this.algorithm.next_difficulty(
      difficulty,
      Rating.Easy
    );
    next_easy.stability = this.algorithm.next_recall_stability(
      difficulty,
      stability,
      retrievability,
      Rating.Easy
    );
  }
  /**
   * Review/New next_interval
   */
  next_interval(next_again, next_hard, next_good, next_easy, interval) {
    let again_interval, hard_interval, good_interval, easy_interval;
    again_interval = this.algorithm.next_interval(
      next_again.stability,
      interval
    );
    hard_interval = this.algorithm.next_interval(next_hard.stability, interval);
    good_interval = this.algorithm.next_interval(next_good.stability, interval);
    easy_interval = this.algorithm.next_interval(next_easy.stability, interval);
    again_interval = Math.min(again_interval, hard_interval);
    hard_interval = Math.max(hard_interval, again_interval + 1);
    good_interval = Math.max(good_interval, hard_interval + 1);
    easy_interval = Math.max(easy_interval, good_interval + 1);
    next_again.scheduled_days = again_interval;
    next_again.due = date_scheduler(this.review_time, again_interval, true);
    next_hard.scheduled_days = hard_interval;
    next_hard.due = date_scheduler(this.review_time, hard_interval, true);
    next_good.scheduled_days = good_interval;
    next_good.due = date_scheduler(this.review_time, good_interval, true);
    next_easy.scheduled_days = easy_interval;
    next_easy.due = date_scheduler(this.review_time, easy_interval, true);
  }
  /**
   * Review/New next_state
   */
  next_state(next_again, next_hard, next_good, next_easy) {
    next_again.state = State.Review;
    next_again.learning_steps = 0;
    next_hard.state = State.Review;
    next_hard.learning_steps = 0;
    next_good.state = State.Review;
    next_good.learning_steps = 0;
    next_easy.state = State.Review;
    next_easy.learning_steps = 0;
  }
  update_next(next_again, next_hard, next_good, next_easy) {
    const item_again = {
      card: next_again,
      log: this.buildLog(Rating.Again)
    };
    const item_hard = {
      card: next_hard,
      log: super.buildLog(Rating.Hard)
    };
    const item_good = {
      card: next_good,
      log: super.buildLog(Rating.Good)
    };
    const item_easy = {
      card: next_easy,
      log: super.buildLog(Rating.Easy)
    };
    this.next.set(Rating.Again, item_again);
    this.next.set(Rating.Hard, item_hard);
    this.next.set(Rating.Good, item_good);
    this.next.set(Rating.Easy, item_easy);
  }
}

class Reschedule {
  fsrs;
  /**
   * Creates an instance of the `Reschedule` class.
   * @param fsrs - An instance of the FSRS class used for scheduling.
   */
  constructor(fsrs) {
    this.fsrs = fsrs;
  }
  /**
   * Replays a review for a card and determines the next review date based on the given rating.
   * @param card - The card being reviewed.
   * @param reviewed - The date the card was reviewed.
   * @param rating - The grade given to the card during the review.
   * @returns A `RecordLogItem` containing the updated card and review log.
   */
  replay(card, reviewed, rating) {
    return this.fsrs.next(card, reviewed, rating);
  }
  /**
   * Processes a manual review for a card, allowing for custom state, stability, difficulty, and due date.
   * @param card - The card being reviewed.
   * @param state - The state of the card after the review.
   * @param reviewed - The date the card was reviewed.
   * @param elapsed_days - The number of days since the last review.
   * @param stability - (Optional) The stability of the card.
   * @param difficulty - (Optional) The difficulty of the card.
   * @param due - (Optional) The due date for the next review.
   * @returns A `RecordLogItem` containing the updated card and review log.
   * @throws Will throw an error if the state or due date is not provided when required.
   */
  handleManualRating(card, state, reviewed, elapsed_days, stability, difficulty, due) {
    if (typeof state === "undefined") {
      throw new Error("reschedule: state is required for manual rating");
    }
    let log;
    let next_card;
    if (state === State.New) {
      log = {
        rating: Rating.Manual,
        state,
        due: due ?? reviewed,
        stability: card.stability,
        difficulty: card.difficulty,
        elapsed_days,
        last_elapsed_days: card.elapsed_days,
        scheduled_days: card.scheduled_days,
        learning_steps: card.learning_steps,
        review: reviewed
      };
      next_card = createEmptyCard(reviewed);
      next_card.last_review = reviewed;
    } else {
      if (typeof due === "undefined") {
        throw new Error("reschedule: due is required for manual rating");
      }
      const scheduled_days = date_diff(due, reviewed, "days");
      log = {
        rating: Rating.Manual,
        state: card.state,
        due: card.last_review || card.due,
        stability: card.stability,
        difficulty: card.difficulty,
        elapsed_days,
        last_elapsed_days: card.elapsed_days,
        scheduled_days: card.scheduled_days,
        learning_steps: card.learning_steps,
        review: reviewed
      };
      next_card = {
        ...card,
        state,
        due,
        last_review: reviewed,
        stability: stability || card.stability,
        difficulty: difficulty || card.difficulty,
        elapsed_days,
        scheduled_days,
        reps: card.reps + 1
      };
    }
    return { card: next_card, log };
  }
  /**
   * Reschedules a card based on its review history.
   *
   * @param current_card - The card to be rescheduled.
   * @param reviews - An array of review history objects.
   * @returns An array of record log items representing the rescheduling process.
   */
  reschedule(current_card, reviews) {
    const collections = [];
    let cur_card = createEmptyCard(current_card.due);
    for (const review of reviews) {
      let item;
      review.review = TypeConvert.time(review.review);
      if (review.rating === Rating.Manual) {
        let interval = 0;
        if (cur_card.state !== State.New && cur_card.last_review) {
          interval = date_diff(review.review, cur_card.last_review, "days");
        }
        item = this.handleManualRating(
          cur_card,
          review.state,
          review.review,
          interval,
          review.stability,
          review.difficulty,
          review.due ? TypeConvert.time(review.due) : void 0
        );
      } else {
        item = this.replay(cur_card, review.review, review.rating);
      }
      collections.push(item);
      cur_card = item.card;
    }
    return collections;
  }
  calculateManualRecord(current_card, now, record_log_item, update_memory) {
    if (!record_log_item) {
      return null;
    }
    const { card: reschedule_card, log } = record_log_item;
    const cur_card = TypeConvert.card(current_card);
    if (cur_card.due.getTime() === reschedule_card.due.getTime()) {
      return null;
    }
    cur_card.scheduled_days = date_diff(
      reschedule_card.due,
      cur_card.due,
      "days"
    );
    return this.handleManualRating(
      cur_card,
      reschedule_card.state,
      TypeConvert.time(now),
      log.elapsed_days,
      update_memory ? reschedule_card.stability : void 0,
      update_memory ? reschedule_card.difficulty : void 0,
      reschedule_card.due
    );
  }
}

class FSRS extends FSRSAlgorithm {
  strategyHandler = /* @__PURE__ */ new Map();
  Scheduler;
  constructor(param) {
    super(param);
    const { enable_short_term } = this.parameters;
    this.Scheduler = enable_short_term ? BasicScheduler : LongTermScheduler;
  }
  params_handler_proxy() {
    const _this = this;
    return {
      set: function(target, prop, value) {
        if (prop === "request_retention" && Number.isFinite(value)) {
          _this.intervalModifier = _this.calculate_interval_modifier(
            Number(value)
          );
        } else if (prop === "enable_short_term") {
          _this.Scheduler = value === true ? BasicScheduler : LongTermScheduler;
        } else if (prop === "w") {
          value = migrateParameters(
            value,
            target.relearning_steps.length,
            target.enable_short_term
          );
          _this.forgetting_curve = forgetting_curve.bind(this, value);
          _this.intervalModifier = _this.calculate_interval_modifier(
            Number(target.request_retention)
          );
        }
        Reflect.set(target, prop, value);
        return true;
      }
    };
  }
  useStrategy(mode, handler) {
    this.strategyHandler.set(mode, handler);
    return this;
  }
  clearStrategy(mode) {
    if (mode) {
      this.strategyHandler.delete(mode);
    } else {
      this.strategyHandler.clear();
    }
    return this;
  }
  getScheduler(card, now) {
    const schedulerStrategy = this.strategyHandler.get(
      StrategyMode.SCHEDULER
    );
    const Scheduler = schedulerStrategy || this.Scheduler;
    const instance = new Scheduler(card, now, this, this.strategyHandler);
    return instance;
  }
  /**
   * Display the collection of cards and logs for the four scenarios after scheduling the card at the current time.
   * @param card Card to be processed
   * @param now Current time or scheduled time
   * @param afterHandler Convert the result to another type. (Optional)
   * @example
   * ```typescript
   * const card: Card = createEmptyCard(new Date());
   * const f = fsrs();
   * const recordLog = f.repeat(card, new Date());
   * ```
   * @example
   * ```typescript
   * interface RevLogUnchecked
   *   extends Omit<ReviewLog, "due" | "review" | "state" | "rating"> {
   *   cid: string;
   *   due: Date | number;
   *   state: StateType;
   *   review: Date | number;
   *   rating: RatingType;
   * }
   *
   * interface RepeatRecordLog {
   *   card: CardUnChecked; //see method: createEmptyCard
   *   log: RevLogUnchecked;
   * }
   *
   * function repeatAfterHandler(recordLog: RecordLog) {
   *     const record: { [key in Grade]: RepeatRecordLog } = {} as {
   *       [key in Grade]: RepeatRecordLog;
   *     };
   *     for (const grade of Grades) {
   *       record[grade] = {
   *         card: {
   *           ...(recordLog[grade].card as Card & { cid: string }),
   *           due: recordLog[grade].card.due.getTime(),
   *           state: State[recordLog[grade].card.state] as StateType,
   *           last_review: recordLog[grade].card.last_review
   *             ? recordLog[grade].card.last_review!.getTime()
   *             : null,
   *         },
   *         log: {
   *           ...recordLog[grade].log,
   *           cid: (recordLog[grade].card as Card & { cid: string }).cid,
   *           due: recordLog[grade].log.due.getTime(),
   *           review: recordLog[grade].log.review.getTime(),
   *           state: State[recordLog[grade].log.state] as StateType,
   *           rating: Rating[recordLog[grade].log.rating] as RatingType,
   *         },
   *       };
   *     }
   *     return record;
   * }
   * const card: Card = createEmptyCard(new Date(), cardAfterHandler); //see method:  createEmptyCard
   * const f = fsrs();
   * const recordLog = f.repeat(card, new Date(), repeatAfterHandler);
   * ```
   */
  repeat(card, now, afterHandler) {
    const instance = this.getScheduler(card, now);
    const recordLog = instance.preview();
    if (afterHandler && typeof afterHandler === "function") {
      return afterHandler(recordLog);
    } else {
      return recordLog;
    }
  }
  /**
   * Display the collection of cards and logs for the card scheduled at the current time, after applying a specific grade rating.
   * @param card Card to be processed
   * @param now Current time or scheduled time
   * @param grade Rating of the review (Again, Hard, Good, Easy)
   * @param afterHandler Convert the result to another type. (Optional)
   * @example
   * ```typescript
   * const card: Card = createEmptyCard(new Date());
   * const f = fsrs();
   * const recordLogItem = f.next(card, new Date(), Rating.Again);
   * ```
   * @example
   * ```typescript
   * interface RevLogUnchecked
   *   extends Omit<ReviewLog, "due" | "review" | "state" | "rating"> {
   *   cid: string;
   *   due: Date | number;
   *   state: StateType;
   *   review: Date | number;
   *   rating: RatingType;
   * }
   *
   * interface NextRecordLog {
   *   card: CardUnChecked; //see method: createEmptyCard
   *   log: RevLogUnchecked;
   * }
   *
  function nextAfterHandler(recordLogItem: RecordLogItem) {
    const recordItem = {
      card: {
        ...(recordLogItem.card as Card & { cid: string }),
        due: recordLogItem.card.due.getTime(),
        state: State[recordLogItem.card.state] as StateType,
        last_review: recordLogItem.card.last_review
          ? recordLogItem.card.last_review!.getTime()
          : null,
      },
      log: {
        ...recordLogItem.log,
        cid: (recordLogItem.card as Card & { cid: string }).cid,
        due: recordLogItem.log.due.getTime(),
        review: recordLogItem.log.review.getTime(),
        state: State[recordLogItem.log.state] as StateType,
        rating: Rating[recordLogItem.log.rating] as RatingType,
      },
    };
    return recordItem
  }
   * const card: Card = createEmptyCard(new Date(), cardAfterHandler); //see method:  createEmptyCard
   * const f = fsrs();
   * const recordLogItem = f.repeat(card, new Date(), Rating.Again, nextAfterHandler);
   * ```
   */
  next(card, now, grade, afterHandler) {
    const instance = this.getScheduler(card, now);
    const g = TypeConvert.rating(grade);
    if (g === Rating.Manual) {
      throw new Error("Cannot review a manual rating");
    }
    const recordLogItem = instance.review(g);
    if (afterHandler && typeof afterHandler === "function") {
      return afterHandler(recordLogItem);
    } else {
      return recordLogItem;
    }
  }
  /**
   * Get the retrievability of the card
   * @param card  Card to be processed
   * @param now  Current time or scheduled time
   * @param format  default:true , Convert the result to another type. (Optional)
   * @returns  The retrievability of the card,if format is true, the result is a string, otherwise it is a number
   */
  get_retrievability(card, now, format = true) {
    const processedCard = TypeConvert.card(card);
    now = now ? TypeConvert.time(now) : /* @__PURE__ */ new Date();
    const t = processedCard.state !== State.New ? Math.max(date_diff(now, processedCard.last_review, "days"), 0) : 0;
    const r = processedCard.state !== State.New ? this.forgetting_curve(t, +processedCard.stability.toFixed(8)) : 0;
    return format ? `${(r * 100).toFixed(2)}%` : r;
  }
  /**
   *
   * @param card Card to be processed
   * @param log last review log
   * @param afterHandler Convert the result to another type. (Optional)
   * @example
   * ```typescript
   * const now = new Date();
   * const f = fsrs();
   * const emptyCardFormAfterHandler = createEmptyCard(now);
   * const repeatFormAfterHandler = f.repeat(emptyCardFormAfterHandler, now);
   * const { card, log } = repeatFormAfterHandler[Rating.Hard];
   * const rollbackFromAfterHandler = f.rollback(card, log);
   * ```
   *
   * @example
   * ```typescript
   * const now = new Date();
   * const f = fsrs();
   * const emptyCardFormAfterHandler = createEmptyCard(now, cardAfterHandler);  //see method: createEmptyCard
   * const repeatFormAfterHandler = f.repeat(emptyCardFormAfterHandler, now, repeatAfterHandler); //see method: fsrs.repeat()
   * const { card, log } = repeatFormAfterHandler[Rating.Hard];
   * const rollbackFromAfterHandler = f.rollback(card, log, cardAfterHandler);
   * ```
   */
  rollback(card, log, afterHandler) {
    const processedCard = TypeConvert.card(card);
    const processedLog = TypeConvert.review_log(log);
    if (processedLog.rating === Rating.Manual) {
      throw new Error("Cannot rollback a manual rating");
    }
    let last_due;
    let last_review;
    let last_lapses;
    switch (processedLog.state) {
      case State.New:
        last_due = processedLog.due;
        last_review = void 0;
        last_lapses = 0;
        break;
      case State.Learning:
      case State.Relearning:
      case State.Review:
        last_due = processedLog.review;
        last_review = processedLog.due;
        last_lapses = processedCard.lapses - (processedLog.rating === Rating.Again && processedLog.state === State.Review ? 1 : 0);
        break;
    }
    const prevCard = {
      ...processedCard,
      due: last_due,
      stability: processedLog.stability,
      difficulty: processedLog.difficulty,
      elapsed_days: processedLog.last_elapsed_days,
      scheduled_days: processedLog.scheduled_days,
      reps: Math.max(0, processedCard.reps - 1),
      lapses: Math.max(0, last_lapses),
      learning_steps: processedLog.learning_steps,
      state: processedLog.state,
      last_review
    };
    if (afterHandler && typeof afterHandler === "function") {
      return afterHandler(prevCard);
    } else {
      return prevCard;
    }
  }
  /**
   *
   * @param card Card to be processed
   * @param now Current time or scheduled time
   * @param reset_count Should the review count information(reps,lapses) be reset. (Optional)
   * @param afterHandler Convert the result to another type. (Optional)
   * @example
   * ```typescript
   * const now = new Date();
   * const f = fsrs();
   * const emptyCard = createEmptyCard(now);
   * const scheduling_cards = f.repeat(emptyCard, now);
   * const { card, log } = scheduling_cards[Rating.Hard];
   * const forgetCard = f.forget(card, new Date(), true);
   * ```
   *
   * @example
   * ```typescript
   * interface RepeatRecordLog {
   *   card: CardUnChecked; //see method: createEmptyCard
   *   log: RevLogUnchecked; //see method: fsrs.repeat()
   * }
   *
   * function forgetAfterHandler(recordLogItem: RecordLogItem): RepeatRecordLog {
   *     return {
   *       card: {
   *         ...(recordLogItem.card as Card & { cid: string }),
   *         due: recordLogItem.card.due.getTime(),
   *         state: State[recordLogItem.card.state] as StateType,
   *         last_review: recordLogItem.card.last_review
   *           ? recordLogItem.card.last_review!.getTime()
   *           : null,
   *       },
   *       log: {
   *         ...recordLogItem.log,
   *         cid: (recordLogItem.card as Card & { cid: string }).cid,
   *         due: recordLogItem.log.due.getTime(),
   *         review: recordLogItem.log.review.getTime(),
   *         state: State[recordLogItem.log.state] as StateType,
   *         rating: Rating[recordLogItem.log.rating] as RatingType,
   *       },
   *     };
   * }
   * const now = new Date();
   * const f = fsrs();
   * const emptyCardFormAfterHandler = createEmptyCard(now, cardAfterHandler); //see method:  createEmptyCard
   * const repeatFormAfterHandler = f.repeat(emptyCardFormAfterHandler, now, repeatAfterHandler); //see method: fsrs.repeat()
   * const { card } = repeatFormAfterHandler[Rating.Hard];
   * const forgetFromAfterHandler = f.forget(card, date_scheduler(now, 1, true), false, forgetAfterHandler);
   * ```
   */
  forget(card, now, reset_count = false, afterHandler) {
    const processedCard = TypeConvert.card(card);
    now = TypeConvert.time(now);
    const scheduled_days = processedCard.state === State.New ? 0 : date_diff(now, processedCard.due, "days");
    const forget_log = {
      rating: Rating.Manual,
      state: processedCard.state,
      due: processedCard.due,
      stability: processedCard.stability,
      difficulty: processedCard.difficulty,
      elapsed_days: 0,
      last_elapsed_days: processedCard.elapsed_days,
      scheduled_days,
      learning_steps: processedCard.learning_steps,
      review: now
    };
    const forget_card = {
      ...processedCard,
      due: now,
      stability: 0,
      difficulty: 0,
      elapsed_days: 0,
      scheduled_days: 0,
      reps: reset_count ? 0 : processedCard.reps,
      lapses: reset_count ? 0 : processedCard.lapses,
      learning_steps: 0,
      state: State.New,
      last_review: processedCard.last_review
    };
    const recordLogItem = { card: forget_card, log: forget_log };
    if (afterHandler && typeof afterHandler === "function") {
      return afterHandler(recordLogItem);
    } else {
      return recordLogItem;
    }
  }
  /**
   * Reschedules the current card and returns the rescheduled collections and reschedule item.
   *
   * @template T - The type of the record log item.
   * @param {CardInput | Card} current_card - The current card to be rescheduled.
   * @param {Array<FSRSHistory>} reviews - The array of FSRSHistory objects representing the reviews.
   * @param {Partial<RescheduleOptions<T>>} options - The optional reschedule options.
   * @returns {IReschedule<T>} - The rescheduled collections and reschedule item.
   *
   * @example
   * ```typescript
   * const f = fsrs()
   * const grades: Grade[] = [Rating.Good, Rating.Good, Rating.Good, Rating.Good]
   * const reviews_at = [
   *   new Date(2024, 8, 13),
   *   new Date(2024, 8, 13),
   *   new Date(2024, 8, 17),
   *   new Date(2024, 8, 28),
   * ]
   *
   * const reviews: FSRSHistory[] = []
   * for (let i = 0; i < grades.length; i++) {
   *   reviews.push({
   *     rating: grades[i],
   *     review: reviews_at[i],
   *   })
   * }
   *
   * const results_short = scheduler.reschedule(
   *   createEmptyCard(),
   *   reviews,
   *   {
   *     skipManual: false,
   *   }
   * )
   * console.log(results_short)
   * ```
   */
  reschedule(current_card, reviews = [], options = {}) {
    const {
      recordLogHandler,
      reviewsOrderBy,
      skipManual = true,
      now = /* @__PURE__ */ new Date(),
      update_memory_state: updateMemoryState = false
    } = options;
    if (reviewsOrderBy && typeof reviewsOrderBy === "function") {
      reviews.sort(reviewsOrderBy);
    }
    if (skipManual) {
      reviews = reviews.filter((review) => review.rating !== Rating.Manual);
    }
    const rescheduleSvc = new Reschedule(this);
    const collections = rescheduleSvc.reschedule(
      options.first_card || createEmptyCard(),
      reviews
    );
    const len = collections.length;
    const cur_card = TypeConvert.card(current_card);
    const manual_item = rescheduleSvc.calculateManualRecord(
      cur_card,
      now,
      len ? collections[len - 1] : void 0,
      updateMemoryState
    );
    if (recordLogHandler && typeof recordLogHandler === "function") {
      return {
        collections: collections.map(recordLogHandler),
        reschedule_item: manual_item ? recordLogHandler(manual_item) : null
      };
    }
    return {
      collections,
      reschedule_item: manual_item
    };
  }
}
const fsrs = (params) => {
  return new FSRS(params || {});
};


//# sourceMappingURL=index.mjs.map

  return { AbstractScheduler, BasicLearningStepsStrategy, CLAMP_PARAMETERS, ConvertStepUnitToMinutes, DefaultInitSeedStrategy, FSRS, FSRS5_DEFAULT_DECAY, FSRS6_DEFAULT_DECAY, FSRSAlgorithm, FSRSVersion, GenSeedStrategyWithCardId, Grades, INIT_S_MAX, Rating, S_MAX, S_MIN, State, StrategyMode, TypeConvert, W17_W18_Ceiling, checkParameters, clamp, clipParameters, computeDecayFactor, createEmptyCard, dateDiffInDays, date_diff, date_scheduler, default_enable_fuzz, default_enable_short_term, default_learning_steps, default_maximum_interval, default_relearning_steps, default_request_retention, default_w, fixDate, fixRating, fixState, forgetting_curve, formatDate, fsrs, generatorParameters, get_fuzz_range, migrateParameters, show_diff_message };
  })();

  // ==================== data/words_g3.js ====================
  const __wordsG3 = (function () {
// 人教版 PEP 小学英语三年级上下册清洗词库（8 单元 135 词）
// 严格遵循小鱼书包·单词彩墨水枪数据契约

const UNITS = [
  {
    id: "g3s1-u1",
    grade: "g3s1",
    gradeLabel: "三年级上册",
    unitLabel: "Unit 1",
    title: "文具小城堡",
    icon: "✏️",
    themeColor: "#FF9F43",
    bossName: "瞌睡涂鸦怪",
    sticker: {
      id: "st-g3s1-u1",
      name: "文具小射手",
      icon: "✏️",
      desc: "收服文具城堡的彩墨小天才",
    },
    words: [
      {
        id: "g3s1-u1-ruler",
        unitId: "g3s1-u1",
        en: "ruler",
        zh: "尺子",
        phonetic: "/ˈruːlər/",
        emoji: "📏",
        syllables: ["ru", "ler"],
        tricky: "u",
        example: "I have a ruler.",
        exampleZh: "我有一把尺子。",
      },
      {
        id: "g3s1-u1-pencil",
        unitId: "g3s1-u1",
        en: "pencil",
        zh: "铅笔",
        phonetic: "/ˈpensl/",
        emoji: "✏️",
        syllables: ["pen", "cil"],
        tricky: "ci",
        example: "Show me your pencil.",
        exampleZh: "给我看看你的铅笔。",
      },
      {
        id: "g3s1-u1-eraser",
        unitId: "g3s1-u1",
        en: "eraser",
        zh: "橡皮",
        phonetic: "/ɪˈreɪsər/",
        emoji: "🧽",
        syllables: ["e", "ra", "ser"],
        tricky: "ra",
        example: "I have an eraser.",
        exampleZh: "我有一块橡皮。",
      },
      {
        id: "g3s1-u1-crayon",
        unitId: "g3s1-u1",
        en: "crayon",
        zh: "蜡笔",
        phonetic: "/ˈkreɪən/",
        emoji: "🖍️",
        syllables: ["cray", "on"],
        tricky: "ay",
        example: "Open your crayon box.",
        exampleZh: "打开你的蜡笔盒。",
      },
      {
        id: "g3s1-u1-bag",
        unitId: "g3s1-u1",
        en: "bag",
        zh: "书包",
        phonetic: "/bæɡ/",
        emoji: "🎒",
        syllables: ["b", "ag"],
        tricky: "a",
        example: "Carry your bag.",
        exampleZh: "背上你的书包。",
      },
      {
        id: "g3s1-u1-pen",
        unitId: "g3s1-u1",
        en: "pen",
        zh: "钢笔",
        phonetic: "/pen/",
        emoji: "🖊️",
        syllables: ["p", "en"],
        tricky: "e",
        example: "This is my pen.",
        exampleZh: "这是我的钢笔。",
      },
      {
        id: "g3s1-u1-pencil-box",
        unitId: "g3s1-u1",
        en: "pencil box",
        zh: "铅笔盒",
        phonetic: "/ˈpensl bɑːks/",
        emoji: "🗃️",
        syllables: ["pen", "cil", "box"],
        tricky: "ci",
        example: "Open your pencil box.",
        exampleZh: "打开你的铅笔盒。",
      },
      {
        id: "g3s1-u1-book",
        unitId: "g3s1-u1",
        en: "book",
        zh: "书",
        phonetic: "/bʊk/",
        emoji: "📖",
        syllables: ["b", "ook"],
        tricky: "oo",
        example: "Close your book.",
        exampleZh: "合上你的书。",
      },
      {
        id: "g3s1-u1-no",
        unitId: "g3s1-u1",
        en: "no",
        zh: "不；没有",
        phonetic: "/noʊ/",
        emoji: "🙅",
        syllables: ["n", "o"],
        tricky: "o",
        example: "No, thank you.",
        exampleZh: "不用了，谢谢你。",
      },
      {
        id: "g3s1-u1-your",
        unitId: "g3s1-u1",
        en: "your",
        zh: "你的；你们的",
        phonetic: "/jʊr/",
        emoji: "👉",
        syllables: ["y", "our"],
        tricky: "ou",
        example: "What is your name?",
        exampleZh: "你叫什么名字？",
      },
      {
        id: "g3s1-u1-red",
        unitId: "g3s1-u1",
        en: "red",
        zh: "红色",
        phonetic: "/red/",
        emoji: "🟥",
        syllables: ["r", "ed"],
        tricky: "e",
        example: "I see red.",
        exampleZh: "我看见红色。",
      },
      {
        id: "g3s1-u1-green",
        unitId: "g3s1-u1",
        en: "green",
        zh: "绿色",
        phonetic: "/ɡriːn/",
        emoji: "🟩",
        syllables: ["gr", "een"],
        tricky: "ee",
        example: "Show me green.",
        exampleZh: "给我看绿色。",
      },
      {
        id: "g3s1-u1-yellow",
        unitId: "g3s1-u1",
        en: "yellow",
        zh: "黄色",
        phonetic: "/ˈjeloʊ/",
        emoji: "🟨",
        syllables: ["yel", "low"],
        tricky: "ll",
        example: "I see a yellow duck.",
        exampleZh: "我看见一只黄色鸭子。",
      },
      {
        id: "g3s1-u1-blue",
        unitId: "g3s1-u1",
        en: "blue",
        zh: "蓝色",
        phonetic: "/bluː/",
        emoji: "🟦",
        syllables: ["bl", "ue"],
        tricky: "ue",
        example: "Colour it blue.",
        exampleZh: "把它涂成蓝色。",
      },
      {
        id: "g3s1-u1-black",
        unitId: "g3s1-u1",
        en: "black",
        zh: "黑色",
        phonetic: "/blæk/",
        emoji: "⬛",
        syllables: ["bl", "ack"],
        tricky: "ck",
        example: "My pen is black.",
        exampleZh: "我的钢笔是黑色的。",
      },
      {
        id: "g3s1-u1-brown",
        unitId: "g3s1-u1",
        en: "brown",
        zh: "棕色",
        phonetic: "/braʊn/",
        emoji: "🟫",
        syllables: ["br", "own"],
        tricky: "ow",
        example: "Colour the bear brown.",
        exampleZh: "把小熊涂成棕色。",
      },
    ],
  },
  {
    id: "g3s1-u2",
    grade: "g3s1",
    gradeLabel: "三年级上册",
    unitLabel: "Unit 2",
    title: "身体与校园",
    icon: "🏫",
    themeColor: "#54A0FF",
    bossName: "顽皮墨水团",
    sticker: {
      id: "st-g3s1-u2",
      name: "活力小达人",
      icon: "🏫",
      desc: "点亮身体密码的元气小射手",
    },
    words: [
      {
        id: "g3s1-u2-white",
        unitId: "g3s1-u2",
        en: "white",
        zh: "白色",
        phonetic: "/waɪt/",
        emoji: "⬜",
        syllables: ["wh", "ite"],
        tricky: "wh",
        example: "Touch the white cloud.",
        exampleZh: "摸摸白色的云朵。",
      },
      {
        id: "g3s1-u2-orange",
        unitId: "g3s1-u2",
        en: "orange",
        zh: "橙色",
        phonetic: "/ˈɔrɪndʒ/",
        emoji: "🟧",
        syllables: ["or", "ange"],
        tricky: "ge",
        example: "Colour the flower orange.",
        exampleZh: "把花涂成橙色。",
      },
      {
        id: "g3s1-u2-ok",
        unitId: "g3s1-u2",
        en: "OK",
        zh: "好；行",
        phonetic: "/ˌoʊˈkeɪ/",
        emoji: "👌",
        syllables: ["O", "K"],
        tricky: "K",
        example: "OK, let's go!",
        exampleZh: "好呀，我们走吧！",
      },
      {
        id: "g3s1-u2-mum",
        unitId: "g3s1-u2",
        en: "mum",
        zh: "妈妈",
        phonetic: "/mʌm/",
        emoji: "👩",
        syllables: ["m", "um"],
        tricky: "u",
        example: "Mum, this is Wu Binbin.",
        exampleZh: "妈妈，这是吴斌斌。",
      },
      {
        id: "g3s1-u2-face",
        unitId: "g3s1-u2",
        en: "face",
        zh: "脸",
        phonetic: "/feɪs/",
        emoji: "😊",
        syllables: ["f", "ace"],
        tricky: "ce",
        example: "Touch your face.",
        exampleZh: "摸摸你的脸。",
      },
      {
        id: "g3s1-u2-ear",
        unitId: "g3s1-u2",
        en: "ear",
        zh: "耳朵",
        phonetic: "/ɪr/",
        emoji: "👂",
        syllables: ["e", "ar"],
        tricky: "ea",
        example: "Touch your ear.",
        exampleZh: "摸摸你的耳朵。",
      },
      {
        id: "g3s1-u2-eye",
        unitId: "g3s1-u2",
        en: "eye",
        zh: "眼睛",
        phonetic: "/aɪ/",
        emoji: "👀",
        syllables: ["e", "ye"],
        tricky: "ye",
        example: "Close your eyes.",
        exampleZh: "闭上你的眼睛。",
      },
      {
        id: "g3s1-u2-nose",
        unitId: "g3s1-u2",
        en: "nose",
        zh: "鼻子",
        phonetic: "/noʊz/",
        emoji: "👃",
        syllables: ["n", "ose"],
        tricky: "se",
        example: "Touch your nose.",
        exampleZh: "摸摸你的鼻子。",
      },
      {
        id: "g3s1-u2-mouth",
        unitId: "g3s1-u2",
        en: "mouth",
        zh: "嘴巴",
        phonetic: "/maʊθ/",
        emoji: "👄",
        syllables: ["m", "outh"],
        tricky: "ou",
        example: "Open your mouth.",
        exampleZh: "张开你的嘴巴。",
      },
      {
        id: "g3s1-u2-arm",
        unitId: "g3s1-u2",
        en: "arm",
        zh: "手臂",
        phonetic: "/ɑːrm/",
        emoji: "💪",
        syllables: ["ar", "m"],
        tricky: "ar",
        example: "Wave your arms.",
        exampleZh: "挥挥你的手臂。",
      },
      {
        id: "g3s1-u2-hand",
        unitId: "g3s1-u2",
        en: "hand",
        zh: "手",
        phonetic: "/hænd/",
        emoji: "✋",
        syllables: ["h", "and"],
        tricky: "nd",
        example: "Clap your hands.",
        exampleZh: "拍拍你的手。",
      },
      {
        id: "g3s1-u2-head",
        unitId: "g3s1-u2",
        en: "head",
        zh: "头",
        phonetic: "/hed/",
        emoji: "🧒",
        syllables: ["h", "ead"],
        tricky: "ea",
        example: "Touch your head.",
        exampleZh: "摸摸你的头。",
      },
      {
        id: "g3s1-u2-body",
        unitId: "g3s1-u2",
        en: "body",
        zh: "身体",
        phonetic: "/ˈbɑːdi/",
        emoji: "🧍",
        syllables: ["bo", "dy"],
        tricky: "dy",
        example: "Shake your body.",
        exampleZh: "摇摇你的身体。",
      },
      {
        id: "g3s1-u2-leg",
        unitId: "g3s1-u2",
        en: "leg",
        zh: "腿",
        phonetic: "/leɡ/",
        emoji: "🦵",
        syllables: ["l", "eg"],
        tricky: "e",
        example: "Shake your legs.",
        exampleZh: "抖抖你的腿。",
      },
      {
        id: "g3s1-u2-foot",
        unitId: "g3s1-u2",
        en: "foot",
        zh: "脚",
        phonetic: "/fʊt/",
        emoji: "🦶",
        syllables: ["f", "oot"],
        tricky: "oo",
        example: "Stamp your foot.",
        exampleZh: "跺跺你的脚。",
      },
      {
        id: "g3s1-u2-school",
        unitId: "g3s1-u2",
        en: "school",
        zh: "学校",
        phonetic: "/skuːl/",
        emoji: "🏫",
        syllables: ["sch", "ool"],
        tricky: "ch",
        example: "Let's go to school!",
        exampleZh: "我们去上学吧！",
      },
    ],
  },
  {
    id: "g3s1-u3",
    grade: "g3s1",
    gradeLabel: "三年级上册",
    unitLabel: "Unit 3",
    title: "萌宠动物园",
    icon: "🐼",
    themeColor: "#2ED573",
    bossName: "贪吃墨水熊",
    sticker: {
      id: "st-g3s1-u3",
      name: "萌宠饲养员",
      icon: "🐼",
      desc: "和动物伙伴交朋友的彩墨小侦探",
    },
    words: [
      {
        id: "g3s1-u3-duck",
        unitId: "g3s1-u3",
        en: "duck",
        zh: "鸭子",
        phonetic: "/dʌk/",
        emoji: "🦆",
        syllables: ["d", "uck"],
        tricky: "ck",
        example: "Look at the duck.",
        exampleZh: "看那只鸭子。",
      },
      {
        id: "g3s1-u3-pig",
        unitId: "g3s1-u3",
        en: "pig",
        zh: "猪",
        phonetic: "/pɪɡ/",
        emoji: "🐷",
        syllables: ["p", "ig"],
        tricky: "i",
        example: "It's a fat pig.",
        exampleZh: "它是一只胖胖的小猪。",
      },
      {
        id: "g3s1-u3-cat",
        unitId: "g3s1-u3",
        en: "cat",
        zh: "猫",
        phonetic: "/kæt/",
        emoji: "🐱",
        syllables: ["c", "at"],
        tricky: "a",
        example: "I like this cat.",
        exampleZh: "我喜欢这只猫。",
      },
      {
        id: "g3s1-u3-bear",
        unitId: "g3s1-u3",
        en: "bear",
        zh: "熊",
        phonetic: "/ber/",
        emoji: "🐻",
        syllables: ["b", "ear"],
        tricky: "ea",
        example: "Look at the brown bear.",
        exampleZh: "看那只棕色的熊。",
      },
      {
        id: "g3s1-u3-dog",
        unitId: "g3s1-u3",
        en: "dog",
        zh: "狗",
        phonetic: "/dɔːɡ/",
        emoji: "🐶",
        syllables: ["d", "og"],
        tricky: "o",
        example: "I have a cute dog.",
        exampleZh: "我有一只可爱的小狗。",
      },
      {
        id: "g3s1-u3-elephant",
        unitId: "g3s1-u3",
        en: "elephant",
        zh: "大象",
        phonetic: "/ˈelɪfənt/",
        emoji: "🐘",
        syllables: ["el", "e", "phant"],
        tricky: "ph",
        example: "Look at the elephant!",
        exampleZh: "快看那头大象！",
      },
      {
        id: "g3s1-u3-monkey",
        unitId: "g3s1-u3",
        en: "monkey",
        zh: "猴子",
        phonetic: "/ˈmʌŋki/",
        emoji: "🐒",
        syllables: ["mon", "key"],
        tricky: "ey",
        example: "Act like a monkey.",
        exampleZh: "学一学小猴子。",
      },
      {
        id: "g3s1-u3-bird",
        unitId: "g3s1-u3",
        en: "bird",
        zh: "鸟",
        phonetic: "/bɜːrd/",
        emoji: "🐦",
        syllables: ["b", "ird"],
        tricky: "ir",
        example: "Act like a bird.",
        exampleZh: "学一学小鸟飞。",
      },
      {
        id: "g3s1-u3-tiger",
        unitId: "g3s1-u3",
        en: "tiger",
        zh: "老虎",
        phonetic: "/ˈtaɪɡər/",
        emoji: "🐯",
        syllables: ["ti", "ger"],
        tricky: "i",
        example: "Act like a tiger.",
        exampleZh: "学一学大老虎。",
      },
      {
        id: "g3s1-u3-panda",
        unitId: "g3s1-u3",
        en: "panda",
        zh: "熊猫",
        phonetic: "/ˈpændə/",
        emoji: "🐼",
        syllables: ["pan", "da"],
        tricky: "an",
        example: "The panda is black and white.",
        exampleZh: "大熊猫是黑白相间的。",
      },
      {
        id: "g3s1-u3-zoo",
        unitId: "g3s1-u3",
        en: "zoo",
        zh: "动物园",
        phonetic: "/zuː/",
        emoji: "🦁",
        syllables: ["z", "oo"],
        tricky: "oo",
        example: "Let's go to the zoo!",
        exampleZh: "我们一起去动物园吧！",
      },
      {
        id: "g3s1-u3-funny",
        unitId: "g3s1-u3",
        en: "funny",
        zh: "滑稽的；好笑的",
        phonetic: "/ˈfʌni/",
        emoji: "🤡",
        syllables: ["fun", "ny"],
        tricky: "nn",
        example: "It's a funny dog.",
        exampleZh: "它是一只滑稽的小狗。",
      },
      {
        id: "g3s1-u3-bread",
        unitId: "g3s1-u3",
        en: "bread",
        zh: "面包",
        phonetic: "/bred/",
        emoji: "🍞",
        syllables: ["br", "ead"],
        tricky: "ea",
        example: "I'd like some bread.",
        exampleZh: "我想要一些面包。",
      },
      {
        id: "g3s1-u3-juice",
        unitId: "g3s1-u3",
        en: "juice",
        zh: "果汁",
        phonetic: "/dʒuːs/",
        emoji: "🧃",
        syllables: ["j", "uice"],
        tricky: "ui",
        example: "Have some juice.",
        exampleZh: "喝点果汁吧。",
      },
      {
        id: "g3s1-u3-egg",
        unitId: "g3s1-u3",
        en: "egg",
        zh: "鸡蛋",
        phonetic: "/eɡ/",
        emoji: "🥚",
        syllables: ["e", "gg"],
        tricky: "gg",
        example: "Have an egg, please.",
        exampleZh: "请吃一个鸡蛋。",
      },
      {
        id: "g3s1-u3-milk",
        unitId: "g3s1-u3",
        en: "milk",
        zh: "牛奶",
        phonetic: "/mɪlk/",
        emoji: "🥛",
        syllables: ["m", "ilk"],
        tricky: "lk",
        example: "Drink some milk.",
        exampleZh: "喝点牛奶吧。",
      },
    ],
  },
  {
    id: "g3s1-u4",
    grade: "g3s1",
    gradeLabel: "三年级上册",
    unitLabel: "Unit 4",
    title: "数字美食趴",
    icon: "🎂",
    themeColor: "#FF6B81",
    bossName: "迷糊算术精",
    sticker: {
      id: "st-g3s1-u4",
      name: "派对小寿星",
      icon: "🎂",
      desc: "数清所有美食的彩墨魔法师",
    },
    words: [
      {
        id: "g3s1-u4-water",
        unitId: "g3s1-u4",
        en: "water",
        zh: "水",
        phonetic: "/ˈwɔːtər/",
        emoji: "💧",
        syllables: ["wa", "ter"],
        tricky: "wa",
        example: "Can I have some water?",
        exampleZh: "我可以喝点水吗？",
      },
      {
        id: "g3s1-u4-cake",
        unitId: "g3s1-u4",
        en: "cake",
        zh: "蛋糕",
        phonetic: "/keɪk/",
        emoji: "🍰",
        syllables: ["c", "ake"],
        tricky: "ke",
        example: "Eat some cake.",
        exampleZh: "吃点蛋糕吧。",
      },
      {
        id: "g3s1-u4-fish",
        unitId: "g3s1-u4",
        en: "fish",
        zh: "鱼",
        phonetic: "/fɪʃ/",
        emoji: "🐟",
        syllables: ["f", "ish"],
        tricky: "sh",
        example: "I'd like some fish.",
        exampleZh: "我想要些鱼肉。",
      },
      {
        id: "g3s1-u4-rice",
        unitId: "g3s1-u4",
        en: "rice",
        zh: "米饭",
        phonetic: "/raɪs/",
        emoji: "🍚",
        syllables: ["r", "ice"],
        tricky: "ce",
        example: "Eat some rice.",
        exampleZh: "吃点米饭吧。",
      },
      {
        id: "g3s1-u4-one",
        unitId: "g3s1-u4",
        en: "one",
        zh: "一",
        phonetic: "/wʌn/",
        emoji: "1️⃣",
        syllables: ["o", "ne"],
        tricky: "on",
        example: "This one, please.",
        exampleZh: "请给我这个。",
      },
      {
        id: "g3s1-u4-two",
        unitId: "g3s1-u4",
        en: "two",
        zh: "二",
        phonetic: "/tuː/",
        emoji: "2️⃣",
        syllables: ["tw", "o"],
        tricky: "tw",
        example: "Show me two.",
        exampleZh: "给我比个二。",
      },
      {
        id: "g3s1-u4-three",
        unitId: "g3s1-u4",
        en: "three",
        zh: "三",
        phonetic: "/θriː/",
        emoji: "3️⃣",
        syllables: ["thr", "ee"],
        tricky: "th",
        example: "I see three gifts.",
        exampleZh: "我看见三份礼物。",
      },
      {
        id: "g3s1-u4-four",
        unitId: "g3s1-u4",
        en: "four",
        zh: "四",
        phonetic: "/fɔːr/",
        emoji: "4️⃣",
        syllables: ["f", "our"],
        tricky: "ou",
        example: "I have four crayons.",
        exampleZh: "我有四支蜡笔。",
      },
      {
        id: "g3s1-u4-five",
        unitId: "g3s1-u4",
        en: "five",
        zh: "五",
        phonetic: "/faɪv/",
        emoji: "5️⃣",
        syllables: ["f", "ive"],
        tricky: "ve",
        example: "Give me five!",
        exampleZh: "和我击个掌！",
      },
      {
        id: "g3s1-u4-six",
        unitId: "g3s1-u4",
        en: "six",
        zh: "六",
        phonetic: "/sɪks/",
        emoji: "6️⃣",
        syllables: ["s", "ix"],
        tricky: "x",
        example: "I am six years old.",
        exampleZh: "我六岁了。",
      },
      {
        id: "g3s1-u4-seven",
        unitId: "g3s1-u4",
        en: "seven",
        zh: "七",
        phonetic: "/ˈsevn/",
        emoji: "7️⃣",
        syllables: ["sev", "en"],
        tricky: "v",
        example: "I see seven stars.",
        exampleZh: "我看见七颗星星。",
      },
      {
        id: "g3s1-u4-eight",
        unitId: "g3s1-u4",
        en: "eight",
        zh: "八",
        phonetic: "/eɪt/",
        emoji: "8️⃣",
        syllables: ["eigh", "t"],
        tricky: "gh",
        example: "Eight candles on the cake.",
        exampleZh: "蛋糕上有八根蜡烛。",
      },
      {
        id: "g3s1-u4-nine",
        unitId: "g3s1-u4",
        en: "nine",
        zh: "九",
        phonetic: "/naɪn/",
        emoji: "9️⃣",
        syllables: ["n", "ine"],
        tricky: "in",
        example: "I'm nine years old.",
        exampleZh: "我九岁了。",
      },
      {
        id: "g3s1-u4-ten",
        unitId: "g3s1-u4",
        en: "ten",
        zh: "十",
        phonetic: "/ten/",
        emoji: "🔟",
        syllables: ["t", "en"],
        tricky: "e",
        example: "Count from one to ten.",
        exampleZh: "从一数到十。",
      },
      {
        id: "g3s1-u4-brother",
        unitId: "g3s1-u4",
        en: "brother",
        zh: "哥哥；弟弟",
        phonetic: "/ˈbrʌðər/",
        emoji: "👦",
        syllables: ["bro", "ther"],
        tricky: "th",
        example: "This is my brother.",
        exampleZh: "这是我的哥哥。",
      },
      {
        id: "g3s1-u4-plate",
        unitId: "g3s1-u4",
        en: "plate",
        zh: "盘子",
        phonetic: "/pleɪt/",
        emoji: "🍽️",
        syllables: ["pl", "ate"],
        tricky: "pl",
        example: "How many plates?",
        exampleZh: "有多少个盘子？",
      },
    ],
  },
  {
    id: "g3s2-u1",
    grade: "g3s2",
    gradeLabel: "三年级下册",
    unitLabel: "Unit 1",
    title: "环球新朋友",
    icon: "🌍",
    themeColor: "#1E90FF",
    bossName: "迷路地球仪",
    sticker: {
      id: "st-g3s2-u1",
      name: "环球小使者",
      icon: "🌍",
      desc: "认识世界各地伙伴的彩墨旅行家",
    },
    words: [
      {
        id: "g3s2-u1-uk",
        unitId: "g3s2-u1",
        en: "UK",
        zh: "英国",
        phonetic: "/ˌjuː ˈkeɪ/",
        emoji: "🇬🇧",
        syllables: ["U", "K"],
        tricky: "K",
        example: "I'm from the UK.",
        exampleZh: "我来自英国。",
      },
      {
        id: "g3s2-u1-canada",
        unitId: "g3s2-u1",
        en: "Canada",
        zh: "加拿大",
        phonetic: "/ˈkænədə/",
        emoji: "🇨🇦",
        syllables: ["Ca", "na", "da"],
        tricky: "Ca",
        example: "She's from Canada.",
        exampleZh: "她来自加拿大。",
      },
      {
        id: "g3s2-u1-usa",
        unitId: "g3s2-u1",
        en: "USA",
        zh: "美国",
        phonetic: "/ˌjuː es ˈeɪ/",
        emoji: "🇺🇸",
        syllables: ["U", "S", "A"],
        tricky: "SA",
        example: "He's from the USA.",
        exampleZh: "他来自美国。",
      },
      {
        id: "g3s2-u1-china",
        unitId: "g3s2-u1",
        en: "China",
        zh: "中国",
        phonetic: "/ˈtʃaɪnə/",
        emoji: "🇨🇳",
        syllables: ["Chi", "na"],
        tricky: "Ch",
        example: "I love China!",
        exampleZh: "我爱中国！",
      },
      {
        id: "g3s2-u1-she",
        unitId: "g3s2-u1",
        en: "she",
        zh: "她",
        phonetic: "/ʃiː/",
        emoji: "👧",
        syllables: ["sh", "e"],
        tricky: "sh",
        example: "She is a new student.",
        exampleZh: "她是一位新同学。",
      },
      {
        id: "g3s2-u1-student",
        unitId: "g3s2-u1",
        en: "student",
        zh: "学生",
        phonetic: "/ˈstuːdnt/",
        emoji: "🎒",
        syllables: ["stu", "dent"],
        tricky: "st",
        example: "I am a student.",
        exampleZh: "我是一名学生。",
      },
      {
        id: "g3s2-u1-pupil",
        unitId: "g3s2-u1",
        en: "pupil",
        zh: "小学生",
        phonetic: "/ˈpjuːpl/",
        emoji: "🧢",
        syllables: ["pu", "pil"],
        tricky: "pu",
        example: "He is a pupil.",
        exampleZh: "他是一名小学生。",
      },
      {
        id: "g3s2-u1-he",
        unitId: "g3s2-u1",
        en: "he",
        zh: "他",
        phonetic: "/hiː/",
        emoji: "🧑",
        syllables: ["h", "e"],
        tricky: "h",
        example: "He is my friend.",
        exampleZh: "他是我的朋友。",
      },
      {
        id: "g3s2-u1-teacher",
        unitId: "g3s2-u1",
        en: "teacher",
        zh: "教师",
        phonetic: "/ˈtiːtʃər/",
        emoji: "👩‍🏫",
        syllables: ["tea", "cher"],
        tricky: "ch",
        example: "Miss White is our teacher.",
        exampleZh: "怀特老师是我们的教师。",
      },
      {
        id: "g3s2-u1-boy",
        unitId: "g3s2-u1",
        en: "boy",
        zh: "男孩",
        phonetic: "/bɔɪ/",
        emoji: "👦",
        syllables: ["b", "oy"],
        tricky: "oy",
        example: "He is a clever boy.",
        exampleZh: "他是一个聪明的男孩。",
      },
      {
        id: "g3s2-u1-and",
        unitId: "g3s2-u1",
        en: "and",
        zh: "和；与",
        phonetic: "/ænd/",
        emoji: "🤝",
        syllables: ["a", "nd"],
        tricky: "nd",
        example: "Boys and girls, welcome!",
        exampleZh: "同学们，欢迎你们！",
      },
      {
        id: "g3s2-u1-girl",
        unitId: "g3s2-u1",
        en: "girl",
        zh: "女孩",
        phonetic: "/ɡɜːrl/",
        emoji: "👧",
        syllables: ["g", "irl"],
        tricky: "ir",
        example: "She is a lovely girl.",
        exampleZh: "她是一个可爱的女孩。",
      },
      {
        id: "g3s2-u1-new",
        unitId: "g3s2-u1",
        en: "new",
        zh: "新的",
        phonetic: "/nuː/",
        emoji: "✨",
        syllables: ["n", "ew"],
        tricky: "ew",
        example: "We have two new friends.",
        exampleZh: "我们有两位新朋友。",
      },
      {
        id: "g3s2-u1-friend",
        unitId: "g3s2-u1",
        en: "friend",
        zh: "朋友",
        phonetic: "/frend/",
        emoji: "🧑‍🤝‍🧑",
        syllables: ["fr", "iend"],
        tricky: "ie",
        example: "You are my good friend.",
        exampleZh: "你是我的好朋友。",
      },
      {
        id: "g3s2-u1-today",
        unitId: "g3s2-u1",
        en: "today",
        zh: "今天",
        phonetic: "/təˈdeɪ/",
        emoji: "📅",
        syllables: ["to", "day"],
        tricky: "ay",
        example: "We are happy today!",
        exampleZh: "我们今天很开心！",
      },
      {
        id: "g3s2-u1-father",
        unitId: "g3s2-u1",
        en: "father",
        zh: "爸爸；父亲",
        phonetic: "/ˈfɑːðər/",
        emoji: "👨",
        syllables: ["fa", "ther"],
        tricky: "th",
        example: "Who's that man? He's my father.",
        exampleZh: "那位男士是谁？他是我爸爸。",
      },
      {
        id: "g3s2-u1-dad",
        unitId: "g3s2-u1",
        en: "dad",
        zh: "爸爸",
        phonetic: "/dæd/",
        emoji: "🧔",
        syllables: ["d", "ad"],
        tricky: "a",
        example: "Dad, this is my friend.",
        exampleZh: "爸爸，这是我的朋友。",
      },
      {
        id: "g3s2-u1-man",
        unitId: "g3s2-u1",
        en: "man",
        zh: "男人",
        phonetic: "/mæn/",
        emoji: "🧍‍♂️",
        syllables: ["m", "an"],
        tricky: "a",
        example: "That tall man is my uncle.",
        exampleZh: "那个高个子男人是我叔叔。",
      },
    ],
  },
  {
    id: "g3s2-u2",
    grade: "g3s2",
    gradeLabel: "三年级下册",
    unitLabel: "Unit 2",
    title: "幸福大家庭",
    icon: "🏡",
    themeColor: "#FFA502",
    bossName: "变身泡泡怪",
    sticker: {
      id: "st-g3s2-u2",
      name: "暖心小棉袄",
      icon: "🏡",
      desc: "守护温暖大家庭的彩墨小天使",
    },
    words: [
      {
        id: "g3s2-u2-woman",
        unitId: "g3s2-u2",
        en: "woman",
        zh: "女人",
        phonetic: "/ˈwʊmən/",
        emoji: "🧍‍♀️",
        syllables: ["wo", "man"],
        tricky: "wo",
        example: "Who's that woman?",
        exampleZh: "那位女士是谁？",
      },
      {
        id: "g3s2-u2-mother",
        unitId: "g3s2-u2",
        en: "mother",
        zh: "妈妈；母亲",
        phonetic: "/ˈmʌðər/",
        emoji: "👩‍👧",
        syllables: ["mo", "ther"],
        tricky: "th",
        example: "She is my mother.",
        exampleZh: "她是我的妈妈。",
      },
      {
        id: "g3s2-u2-sister",
        unitId: "g3s2-u2",
        en: "sister",
        zh: "姐姐；妹妹",
        phonetic: "/ˈsɪstər/",
        emoji: "👧",
        syllables: ["sis", "ter"],
        tricky: "st",
        example: "Is she your sister?",
        exampleZh: "她是你的姐姐吗？",
      },
      {
        id: "g3s2-u2-brother",
        unitId: "g3s2-u2",
        en: "brother",
        zh: "哥哥；弟弟",
        phonetic: "/ˈbrʌðər/",
        emoji: "👦",
        syllables: ["bro", "ther"],
        tricky: "br",
        example: "He is my little brother.",
        exampleZh: "他是我的小弟弟。",
      },
      {
        id: "g3s2-u2-grandmother",
        unitId: "g3s2-u2",
        en: "grandmother",
        zh: "奶奶；外婆",
        phonetic: "/ˈɡrænmʌðər/",
        emoji: "👵",
        syllables: ["grand", "mo", "ther"],
        tricky: "nd",
        example: "My grandmother loves me.",
        exampleZh: "我的奶奶很疼爱我。",
      },
      {
        id: "g3s2-u2-grandma",
        unitId: "g3s2-u2",
        en: "grandma",
        zh: "奶奶；姥姥",
        phonetic: "/ˈɡrænmɑː/",
        emoji: "🧶",
        syllables: ["grand", "ma"],
        tricky: "dm",
        example: "Grandma makes yummy cakes.",
        exampleZh: "奶奶做的蛋糕真好吃。",
      },
      {
        id: "g3s2-u2-grandfather",
        unitId: "g3s2-u2",
        en: "grandfather",
        zh: "爷爷；外公",
        phonetic: "/ˈɡrænfɑːðər/",
        emoji: "👴",
        syllables: ["grand", "fa", "ther"],
        tricky: "df",
        example: "My grandfather likes reading.",
        exampleZh: "我爷爷喜欢看书。",
      },
      {
        id: "g3s2-u2-grandpa",
        unitId: "g3s2-u2",
        en: "grandpa",
        zh: "爷爷；姥爷",
        phonetic: "/ˈɡrænpɑː/",
        emoji: "👓",
        syllables: ["grand", "pa"],
        tricky: "dp",
        example: "Grandpa is tall and kind.",
        exampleZh: "爷爷又高又和蔼。",
      },
      {
        id: "g3s2-u2-family",
        unitId: "g3s2-u2",
        en: "family",
        zh: "家庭",
        phonetic: "/ˈfæməli/",
        emoji: "👨‍👩‍👧‍👦",
        syllables: ["fa", "mi", "ly"],
        tricky: "ly",
        example: "I love my family!",
        exampleZh: "我爱我的家人！",
      },
      {
        id: "g3s2-u2-thin",
        unitId: "g3s2-u2",
        en: "thin",
        zh: "瘦的",
        phonetic: "/θɪn/",
        emoji: "🥢",
        syllables: ["th", "in"],
        tricky: "th",
        example: "The monkey is thin.",
        exampleZh: "那只猴子瘦瘦的。",
      },
      {
        id: "g3s2-u2-fat",
        unitId: "g3s2-u2",
        en: "fat",
        zh: "胖的",
        phonetic: "/fæt/",
        emoji: "🦭",
        syllables: ["f", "at"],
        tricky: "a",
        example: "Look at the fat cat.",
        exampleZh: "看那只胖胖的猫。",
      },
      {
        id: "g3s2-u2-tall",
        unitId: "g3s2-u2",
        en: "tall",
        zh: "高的",
        phonetic: "/tɔːl/",
        emoji: "🌲",
        syllables: ["t", "all"],
        tricky: "ll",
        example: "The giraffe is so tall!",
        exampleZh: "长颈鹿真是太高了！",
      },
      {
        id: "g3s2-u2-short",
        unitId: "g3s2-u2",
        en: "short",
        zh: "矮的；短的",
        phonetic: "/ʃɔːrt/",
        emoji: "🍄",
        syllables: ["sh", "ort"],
        tricky: "sh",
        example: "It has a short tail.",
        exampleZh: "它有一条短短的尾巴。",
      },
      {
        id: "g3s2-u2-long",
        unitId: "g3s2-u2",
        en: "long",
        zh: "长的",
        phonetic: "/lɔːŋ/",
        emoji: "🐍",
        syllables: ["l", "ong"],
        tricky: "ng",
        example: "It has a long nose.",
        exampleZh: "它有一个长长的鼻子。",
      },
      {
        id: "g3s2-u2-small",
        unitId: "g3s2-u2",
        en: "small",
        zh: "小的",
        phonetic: "/smɔːl/",
        emoji: "🐭",
        syllables: ["sm", "all"],
        tricky: "sm",
        example: "It has small eyes.",
        exampleZh: "它有一双小眼睛。",
      },
      {
        id: "g3s2-u2-big",
        unitId: "g3s2-u2",
        en: "big",
        zh: "大的",
        phonetic: "/bɪɡ/",
        emoji: "🐳",
        syllables: ["b", "ig"],
        tricky: "i",
        example: "It has a big body.",
        exampleZh: "它有一个大大的身体。",
      },
      {
        id: "g3s2-u2-giraffe",
        unitId: "g3s2-u2",
        en: "giraffe",
        zh: "长颈鹿",
        phonetic: "/dʒəˈræf/",
        emoji: "🦒",
        syllables: ["gi", "raffe"],
        tricky: "gi",
        example: "Look at that giraffe!",
        exampleZh: "看那只长颈鹿！",
      },
      {
        id: "g3s2-u2-so",
        unitId: "g3s2-u2",
        en: "so",
        zh: "这么；那么",
        phonetic: "/soʊ/",
        emoji: "😲",
        syllables: ["s", "o"],
        tricky: "o",
        example: "You are so tall!",
        exampleZh: "你真高呀！",
      },
    ],
  },
  {
    id: "g3s2-u3",
    grade: "g3s2",
    gradeLabel: "三年级下册",
    unitLabel: "Unit 3",
    title: "玩具藏宝屋",
    icon: "🧸",
    themeColor: "#A55EEA",
    bossName: "捣蛋积木怪",
    sticker: {
      id: "st-g3s2-u3",
      name: "寻宝小队长",
      icon: "🧸",
      desc: "找到每一件玩具的彩墨小雷达",
    },
    words: [
      {
        id: "g3s2-u3-children",
        unitId: "g3s2-u3",
        en: "children",
        zh: "孩子们",
        phonetic: "/ˈtʃɪldrən/",
        emoji: "👧👦",
        syllables: ["chil", "dren"],
        tricky: "ch",
        example: "Come here, children!",
        exampleZh: "孩子们，到这里来！",
      },
      {
        id: "g3s2-u3-tail",
        unitId: "g3s2-u3",
        en: "tail",
        zh: "尾巴",
        phonetic: "/teɪl/",
        emoji: "🦊",
        syllables: ["t", "ail"],
        tricky: "ai",
        example: "The fox has a big tail.",
        exampleZh: "狐狸有一条大尾巴。",
      },
      {
        id: "g3s2-u3-on",
        unitId: "g3s2-u3",
        en: "on",
        zh: "在……上面",
        phonetic: "/ɑːn/",
        emoji: "⬆️",
        syllables: ["o", "n"],
        tricky: "o",
        example: "The book is on the desk.",
        exampleZh: "书在书桌上面。",
      },
      {
        id: "g3s2-u3-in",
        unitId: "g3s2-u3",
        en: "in",
        zh: "在……里面",
        phonetic: "/ɪn/",
        emoji: "📥",
        syllables: ["i", "n"],
        tricky: "i",
        example: "It's in your bag.",
        exampleZh: "它在你的书包里面。",
      },
      {
        id: "g3s2-u3-under",
        unitId: "g3s2-u3",
        en: "under",
        zh: "在……下面",
        phonetic: "/ˈʌndər/",
        emoji: "⬇️",
        syllables: ["un", "der"],
        tricky: "un",
        example: "Look under the chair.",
        exampleZh: "看看椅子下面。",
      },
      {
        id: "g3s2-u3-chair",
        unitId: "g3s2-u3",
        en: "chair",
        zh: "椅子",
        phonetic: "/tʃer/",
        emoji: "🪑",
        syllables: ["ch", "air"],
        tricky: "ch",
        example: "Put your bag on the chair.",
        exampleZh: "把书包放在椅子上。",
      },
      {
        id: "g3s2-u3-desk",
        unitId: "g3s2-u3",
        en: "desk",
        zh: "书桌",
        phonetic: "/desk/",
        emoji: "🪵",
        syllables: ["d", "esk"],
        tricky: "sk",
        example: "My ruler is on the desk.",
        exampleZh: "我的尺子在书桌上。",
      },
      {
        id: "g3s2-u3-cap",
        unitId: "g3s2-u3",
        en: "cap",
        zh: "鸭舌帽",
        phonetic: "/kæp/",
        emoji: "🧢",
        syllables: ["c", "ap"],
        tricky: "a",
        example: "Put on a cap.",
        exampleZh: "戴上一顶帽子。",
      },
      {
        id: "g3s2-u3-ball",
        unitId: "g3s2-u3",
        en: "ball",
        zh: "球",
        phonetic: "/bɔːl/",
        emoji: "⚽",
        syllables: ["b", "all"],
        tricky: "ll",
        example: "Bounce a ball.",
        exampleZh: "拍一拍球。",
      },
      {
        id: "g3s2-u3-car",
        unitId: "g3s2-u3",
        en: "car",
        zh: "小汽车",
        phonetic: "/kɑːr/",
        emoji: "🚗",
        syllables: ["c", "ar"],
        tricky: "ar",
        example: "Drive a toy car.",
        exampleZh: "开一开玩具小汽车。",
      },
      {
        id: "g3s2-u3-boat",
        unitId: "g3s2-u3",
        en: "boat",
        zh: "小船",
        phonetic: "/boʊt/",
        emoji: "⛵",
        syllables: ["b", "oat"],
        tricky: "oa",
        example: "Row a boat.",
        exampleZh: "划一划小船。",
      },
      {
        id: "g3s2-u3-map",
        unitId: "g3s2-u3",
        en: "map",
        zh: "地图",
        phonetic: "/mæp/",
        emoji: "🗺️",
        syllables: ["m", "ap"],
        tricky: "a",
        example: "Read a map.",
        exampleZh: "看一看地图。",
      },
      {
        id: "g3s2-u3-toy",
        unitId: "g3s2-u3",
        en: "toy",
        zh: "玩具",
        phonetic: "/tɔɪ/",
        emoji: "🧸",
        syllables: ["t", "oy"],
        tricky: "oy",
        example: "I have a new toy.",
        exampleZh: "我有一个新玩具。",
      },
      {
        id: "g3s2-u3-box",
        unitId: "g3s2-u3",
        en: "box",
        zh: "盒子；箱子",
        phonetic: "/bɑːks/",
        emoji: "📦",
        syllables: ["b", "ox"],
        tricky: "x",
        example: "It's in the toy box.",
        exampleZh: "它在玩具盒里。",
      },
      {
        id: "g3s2-u3-pear",
        unitId: "g3s2-u3",
        en: "pear",
        zh: "梨",
        phonetic: "/per/",
        emoji: "🍐",
        syllables: ["p", "ear"],
        tricky: "ea",
        example: "Do you like pears?",
        exampleZh: "你喜欢吃梨吗？",
      },
      {
        id: "g3s2-u3-apple",
        unitId: "g3s2-u3",
        en: "apple",
        zh: "苹果",
        phonetic: "/ˈæpl/",
        emoji: "🍎",
        syllables: ["ap", "ple"],
        tricky: "pp",
        example: "An apple a day!",
        exampleZh: "每天一个苹果！",
      },
      {
        id: "g3s2-u3-orange",
        unitId: "g3s2-u3",
        en: "orange",
        zh: "橙子",
        phonetic: "/ˈɔrɪndʒ/",
        emoji: "🍊",
        syllables: ["or", "ange"],
        tricky: "ge",
        example: "I'd like an orange.",
        exampleZh: "我想要一个橙子。",
      },
      {
        id: "g3s2-u3-banana",
        unitId: "g3s2-u3",
        en: "banana",
        zh: "香蕉",
        phonetic: "/bəˈnænə/",
        emoji: "🍌",
        syllables: ["ba", "na", "na"],
        tricky: "na",
        example: "Have a sweet banana.",
        exampleZh: "吃一根甜甜的香蕉吧。",
      },
    ],
  },
  {
    id: "g3s2-u4",
    grade: "g3s2",
    gradeLabel: "三年级下册",
    unitLabel: "Unit 4",
    title: "果园数星星",
    icon: "🍓",
    themeColor: "#FF4757",
    bossName: "酸甜果冻怪",
    sticker: {
      id: "st-g3s2-u4",
      name: "丰收小能手",
      icon: "🍓",
      desc: "采满甜甜果篮的彩墨神射手",
    },
    words: [
      {
        id: "g3s2-u4-watermelon",
        unitId: "g3s2-u4",
        en: "watermelon",
        zh: "西瓜",
        phonetic: "/ˈwɔːtərmelən/",
        emoji: "🍉",
        syllables: ["wa", "ter", "me", "lon"],
        tricky: "wa",
        example: "Let's buy a watermelon.",
        exampleZh: "我们买一个大西瓜吧。",
      },
      {
        id: "g3s2-u4-strawberry",
        unitId: "g3s2-u4",
        en: "strawberry",
        zh: "草莓",
        phonetic: "/ˈstrɔːberi/",
        emoji: "🍓",
        syllables: ["straw", "ber", "ry"],
        tricky: "aw",
        example: "Do you like strawberries?",
        exampleZh: "你喜欢吃草莓吗？",
      },
      {
        id: "g3s2-u4-grape",
        unitId: "g3s2-u4",
        en: "grape",
        zh: "葡萄",
        phonetic: "/ɡreɪp/",
        emoji: "🍇",
        syllables: ["gr", "ape"],
        tricky: "gr",
        example: "I like sweet grapes.",
        exampleZh: "我喜欢吃甜葡萄。",
      },
      {
        id: "g3s2-u4-buy",
        unitId: "g3s2-u4",
        en: "buy",
        zh: "买",
        phonetic: "/baɪ/",
        emoji: "🛒",
        syllables: ["b", "uy"],
        tricky: "uy",
        example: "Let's buy some fruit.",
        exampleZh: "我们买点水果吧。",
      },
      {
        id: "g3s2-u4-fruit",
        unitId: "g3s2-u4",
        en: "fruit",
        zh: "水果",
        phonetic: "/fruːt/",
        emoji: "🧺",
        syllables: ["fr", "uit"],
        tricky: "ui",
        example: "Have some fresh fruit.",
        exampleZh: "吃些新鲜水果吧。",
      },
      {
        id: "g3s2-u4-eleven",
        unitId: "g3s2-u4",
        en: "eleven",
        zh: "十一",
        phonetic: "/ɪˈlevn/",
        emoji: "🕯️",
        syllables: ["e", "lev", "en"],
        tricky: "v",
        example: "I see eleven birds.",
        exampleZh: "我看见十一只小鸟。",
      },
      {
        id: "g3s2-u4-twelve",
        unitId: "g3s2-u4",
        en: "twelve",
        zh: "十二",
        phonetic: "/twelv/",
        emoji: "🕛",
        syllables: ["tw", "elve"],
        tricky: "ve",
        example: "There are twelve apples.",
        exampleZh: "这里有十二个苹果。",
      },
      {
        id: "g3s2-u4-thirteen",
        unitId: "g3s2-u4",
        en: "thirteen",
        zh: "十三",
        phonetic: "/ˌθɜːrˈtiːn/",
        emoji: "🍀",
        syllables: ["thir", "teen"],
        tricky: "th",
        example: "I have thirteen pencils.",
        exampleZh: "我有十三支铅笔。",
      },
      {
        id: "g3s2-u4-fourteen",
        unitId: "g3s2-u4",
        en: "fourteen",
        zh: "十四",
        phonetic: "/ˌfɔːrˈtiːn/",
        emoji: "🎈",
        syllables: ["four", "teen"],
        tricky: "ou",
        example: "We have fourteen balloons.",
        exampleZh: "我们有十四个气球。",
      },
      {
        id: "g3s2-u4-fifteen",
        unitId: "g3s2-u4",
        en: "fifteen",
        zh: "十五",
        phonetic: "/ˌfɪfˈtiːn/",
        emoji: "🌕",
        syllables: ["fif", "teen"],
        tricky: "ee",
        example: "Count to fifteen.",
        exampleZh: "数到十五。",
      },
      {
        id: "g3s2-u4-sixteen",
        unitId: "g3s2-u4",
        en: "sixteen",
        zh: "十六",
        phonetic: "/ˌsɪksˈtiːn/",
        emoji: "🍬",
        syllables: ["six", "teen"],
        tricky: "x",
        example: "Sixteen candies in the jar.",
        exampleZh: "罐子里有十六颗糖。",
      },
      {
        id: "g3s2-u4-seventeen",
        unitId: "g3s2-u4",
        en: "seventeen",
        zh: "十七",
        phonetic: "/ˌsevnˈtiːn/",
        emoji: "🌟",
        syllables: ["se", "ven", "teen"],
        tricky: "ev",
        example: "Seventeen stars shine bright.",
        exampleZh: "十七颗星星闪闪发光。",
      },
      {
        id: "g3s2-u4-eighteen",
        unitId: "g3s2-u4",
        en: "eighteen",
        zh: "十八",
        phonetic: "/ˌeɪˈtiːn/",
        emoji: "🖍️",
        syllables: ["eigh", "teen"],
        tricky: "gh",
        example: "You have eighteen crayons.",
        exampleZh: "你有十八支蜡笔。",
      },
      {
        id: "g3s2-u4-nineteen",
        unitId: "g3s2-u4",
        en: "nineteen",
        zh: "十九",
        phonetic: "/ˌnaɪnˈtiːn/",
        emoji: "🦋",
        syllables: ["nine", "teen"],
        tricky: "ne",
        example: "Nineteen butterflies fly.",
        exampleZh: "十九只蝴蝶在飞舞。",
      },
      {
        id: "g3s2-u4-twenty",
        unitId: "g3s2-u4",
        en: "twenty",
        zh: "二十",
        phonetic: "/ˈtwenti/",
        emoji: "🏅",
        syllables: ["twen", "ty"],
        tricky: "tw",
        example: "We have twenty cars!",
        exampleZh: "我们有二十辆小汽车！",
      },
      {
        id: "g3s2-u4-kite",
        unitId: "g3s2-u4",
        en: "kite",
        zh: "风筝",
        phonetic: "/kaɪt/",
        emoji: "🪁",
        syllables: ["k", "ite"],
        tricky: "te",
        example: "Look at the kites!",
        exampleZh: "看天上的风筝！",
      },
      {
        id: "g3s2-u4-beautiful",
        unitId: "g3s2-u4",
        en: "beautiful",
        zh: "美丽的",
        phonetic: "/ˈbjuːtɪfl/",
        emoji: "🌈",
        syllables: ["beau", "ti", "ful"],
        tricky: "ea",
        example: "Oh, it's so beautiful!",
        exampleZh: "哇，它好美呀！",
      },
    ],
  },
];

const ALL_WORDS = UNITS.flatMap((unit) => unit.words);

const WORD_MAP = new Map(ALL_WORDS.map((word) => [word.id, word]));

const PRAISE_LINES = [
  "太棒啦，一发入魂！",
  "这都能秒答，你明明早就记住啦！",
  "彩墨泡泡炸开啦，小射手真厉害！",
  "耳朵真灵，一听就打中了！",
  "完美连击！小鱼老师给你点大大的赞！",
  "哇塞，这拼读功力又涨了一大截！",
  "准得像小神枪手，继续冲呀！",
  "墨水小怪都看呆啦，太强了吧！",
  "今天的状态像小太阳一样发光！",
  "这么难的词也被你轻松拿下啦！",
  "节奏感超好，单词小宇宙爆发啦！",
  "叮咚！又收服一个单词小精灵！",
];

const ENCOURAGE_LINES = [
  "差一点点就打中啦，再听一遍小喇叭！",
  "没关系呀，刚才那发水花在帮你记住它呢！",
  "别着急，看看亮起来的小字母提示吧！",
  "小鱼老师陪着你，再来一发试试看！",
  "记住这个小机关，下一发一定能稳稳命中！",
  "很棒的尝试！多听一次发音就更熟啦！",
  "错一次没关系，它马上就会变成你的老朋友！",
  "深呼吸，瞄准亮晶晶的音节泡泡再打一次！",
];

const BOSS_LINES = {
  intro: [
    "嘿嘿，我是懒洋洋墨水怪！敢来用彩墨水枪叫醒我吗？",
    "想拿走单元贴纸？先接住我的英语单词大考验吧！",
    "哇哈哈，我把这些单词藏进彩墨泡泡里啦，快来找找看！",
  ],
  deflate: [
    "哎哟！被你的彩墨水花打中了，好痒好舒服……",
    "哇啊！你竟然连这题都会，我的墨水盾牌漏气啦！",
    "停一停！你怎么越打越准呀，我要变小啦！",
  ],
  sneeze: [
    "阿嚏——！彩墨水花飞进鼻子里啦，但这次我先躲过去啦！",
    "呼呼，差点被水枪冲走！再给你一次出招的机会！",
    "阿嚏！这个小词可有点狡猾哦，看准字母再来一发！",
  ],
  victory: [
    "噗通！我彻底被你治好睡意啦，单元贴纸送给你！",
    "服气服气！你是真正的单词神射手，我们交个朋友吧！",
    "哇，浑身洗得亮晶晶的！这枚闪亮贴纸归你啦！",
  ],
};

  return { UNITS, ALL_WORDS, WORD_MAP, PRAISE_LINES, ENCOURAGE_LINES, BOSS_LINES };
  })();

  // ==================== data/word_audio_map.js ====================
  const __wordAudioMap = (function () {
// 自动生成的三年级英语单词离线发音映射表（纯 ESM）
// 路径相对于 assets/audio/
const WORD_AUDIO_MAP = {
  "and": "words/w_and.mp3",
  "apple": "words/w_apple.mp3",
  "arm": "words/w_arm.mp3",
  "bag": "words/w_bag.mp3",
  "ball": "words/w_ball.mp3",
  "banana": "words/w_banana.mp3",
  "bear": "words/w_bear.mp3",
  "beautiful": "words/w_beautiful.mp3",
  "big": "words/w_big.mp3",
  "bird": "words/w_bird.mp3",
  "black": "words/w_black.mp3",
  "blue": "words/w_blue.mp3",
  "boat": "words/w_boat.mp3",
  "body": "words/w_body.mp3",
  "book": "words/w_book.mp3",
  "box": "words/w_box.mp3",
  "boy": "words/w_boy.mp3",
  "bread": "words/w_bread.mp3",
  "brother": "words/w_brother.mp3",
  "brown": "words/w_brown.mp3",
  "buy": "words/w_buy.mp3",
  "cake": "words/w_cake.mp3",
  "canada": "words/w_canada.mp3",
  "cap": "words/w_cap.mp3",
  "car": "words/w_car.mp3",
  "cat": "words/w_cat.mp3",
  "chair": "words/w_chair.mp3",
  "children": "words/w_children.mp3",
  "china": "words/w_china.mp3",
  "crayon": "words/w_crayon.mp3",
  "dad": "words/w_dad.mp3",
  "desk": "words/w_desk.mp3",
  "dog": "words/w_dog.mp3",
  "duck": "words/w_duck.mp3",
  "ear": "words/w_ear.mp3",
  "egg": "words/w_egg.mp3",
  "eight": "words/w_eight.mp3",
  "eighteen": "words/w_eighteen.mp3",
  "elephant": "words/w_elephant.mp3",
  "eleven": "words/w_eleven.mp3",
  "eraser": "words/w_eraser.mp3",
  "eye": "words/w_eye.mp3",
  "face": "words/w_face.mp3",
  "family": "words/w_family.mp3",
  "fat": "words/w_fat.mp3",
  "father": "words/w_father.mp3",
  "fifteen": "words/w_fifteen.mp3",
  "fish": "words/w_fish.mp3",
  "five": "words/w_five.mp3",
  "foot": "words/w_foot.mp3",
  "four": "words/w_four.mp3",
  "fourteen": "words/w_fourteen.mp3",
  "friend": "words/w_friend.mp3",
  "fruit": "words/w_fruit.mp3",
  "funny": "words/w_funny.mp3",
  "giraffe": "words/w_giraffe.mp3",
  "girl": "words/w_girl.mp3",
  "grandfather": "words/w_grandfather.mp3",
  "grandma": "words/w_grandma.mp3",
  "grandmother": "words/w_grandmother.mp3",
  "grandpa": "words/w_grandpa.mp3",
  "grape": "words/w_grape.mp3",
  "green": "words/w_green.mp3",
  "hand": "words/w_hand.mp3",
  "he": "words/w_he.mp3",
  "head": "words/w_head.mp3",
  "in": "words/w_in.mp3",
  "juice": "words/w_juice.mp3",
  "kite": "words/w_kite.mp3",
  "leg": "words/w_leg.mp3",
  "long": "words/w_long.mp3",
  "man": "words/w_man.mp3",
  "map": "words/w_map.mp3",
  "milk": "words/w_milk.mp3",
  "monkey": "words/w_monkey.mp3",
  "mother": "words/w_mother.mp3",
  "mouth": "words/w_mouth.mp3",
  "mum": "words/w_mum.mp3",
  "new": "words/w_new.mp3",
  "nine": "words/w_nine.mp3",
  "nineteen": "words/w_nineteen.mp3",
  "no": "words/w_no.mp3",
  "nose": "words/w_nose.mp3",
  "ok": "words/w_ok.mp3",
  "on": "words/w_on.mp3",
  "one": "words/w_one.mp3",
  "orange": "words/w_orange.mp3",
  "panda": "words/w_panda.mp3",
  "pear": "words/w_pear.mp3",
  "pen": "words/w_pen.mp3",
  "pencil": "words/w_pencil.mp3",
  "pencil box": "words/w_pencil_box.mp3",
  "pig": "words/w_pig.mp3",
  "plate": "words/w_plate.mp3",
  "pupil": "words/w_pupil.mp3",
  "red": "words/w_red.mp3",
  "rice": "words/w_rice.mp3",
  "ruler": "words/w_ruler.mp3",
  "school": "words/w_school.mp3",
  "seven": "words/w_seven.mp3",
  "seventeen": "words/w_seventeen.mp3",
  "she": "words/w_she.mp3",
  "short": "words/w_short.mp3",
  "sister": "words/w_sister.mp3",
  "six": "words/w_six.mp3",
  "sixteen": "words/w_sixteen.mp3",
  "small": "words/w_small.mp3",
  "so": "words/w_so.mp3",
  "strawberry": "words/w_strawberry.mp3",
  "student": "words/w_student.mp3",
  "tail": "words/w_tail.mp3",
  "tall": "words/w_tall.mp3",
  "teacher": "words/w_teacher.mp3",
  "ten": "words/w_ten.mp3",
  "thin": "words/w_thin.mp3",
  "thirteen": "words/w_thirteen.mp3",
  "three": "words/w_three.mp3",
  "tiger": "words/w_tiger.mp3",
  "today": "words/w_today.mp3",
  "toy": "words/w_toy.mp3",
  "twelve": "words/w_twelve.mp3",
  "twenty": "words/w_twenty.mp3",
  "two": "words/w_two.mp3",
  "uk": "words/w_uk.mp3",
  "under": "words/w_under.mp3",
  "usa": "words/w_usa.mp3",
  "water": "words/w_water.mp3",
  "watermelon": "words/w_watermelon.mp3",
  "white": "words/w_white.mp3",
  "woman": "words/w_woman.mp3",
  "yellow": "words/w_yellow.mp3",
  "your": "words/w_your.mp3",
  "zoo": "words/w_zoo.mp3",
};

  return { WORD_AUDIO_MAP };
  })();

  // ==================== data/catalog.js ====================
  const __catalog = (function () {
// 《小鱼岛守卫战 · Word Knight》全局常量与数据契约（纯 ESM）
// 架构预留四–六年级与语文/数学扩展槽位

const SUBJECT_PACKS = [
  {
    id: 'en-g3',
    subject: '英语',
    grade: '三年级上/下册（PEP）',
    label: '三年级英语 · PEP 全册',
    wordCount: 135,
    ready: true,
    badge: '已就绪 · 135词真音',
    color: '#38BDF8',
  },
  {
    id: 'en-g4',
    subject: '英语',
    grade: '四年级上/下册（PEP）',
    label: '四年级英语（预留扩展）',
    wordCount: 210,
    ready: false,
    badge: '即将开放',
    color: '#A78BFA',
  },
  {
    id: 'en-g56',
    subject: '英语',
    grade: '五–六年级（PEP）',
    label: '五六年级英语（预留扩展）',
    wordCount: 460,
    ready: false,
    badge: '即将开放',
    color: '#60A5FA',
  },
  {
    id: 'cn-idiom',
    subject: '语文',
    grade: '小学全学段',
    label: '成语与易错字守卫（预留）',
    wordCount: 300,
    ready: false,
    badge: '全科预留',
    color: '#FB923C',
  },
  {
    id: 'math-calc',
    subject: '数学',
    grade: '小学 1–6 年级',
    label: '口算能量守卫（预留）',
    wordCount: 240,
    ready: false,
    badge: '全科预留',
    color: '#84CC16',
  },
];

const DIFFICULTIES = {
  relaxed: {
    id: 'relaxed',
    name: '轻松海岛',
    tag: '推荐初试',
    daySec: 50,
    nightSec: 28,
    enemyHpMult: 0.8,
    enemyDmgMult: 0.8,
    startWood: 30,
    startCrystal: 20,
    rewardMult: 1.0,
  },
  standard: {
    id: 'standard',
    name: '标准守卫',
    tag: '平衡手感',
    daySec: 45,
    nightSec: 30,
    enemyHpMult: 1.0,
    enemyDmgMult: 1.0,
    startWood: 20,
    startCrystal: 15,
    rewardMult: 1.2,
  },
  hero: {
    id: 'hero',
    name: '勇者挑战',
    tag: '爽快割草',
    daySec: 40,
    nightSec: 32,
    enemyHpMult: 1.25,
    enemyDmgMult: 1.2,
    startWood: 15,
    startCrystal: 10,
    rewardMult: 1.45,
  },
};

const WORLD_CONFIG = {
  width: 2400,
  height: 1600,
  coastMargin: 130,
  baseX: 1200,
  baseY: 800,
  baseRadius: 72,
  totalDays: 3,
  baseMaxHp: 600,
  heroMaxHp: 120,
  heroRadius: 24,
  heroSpeed: 290,
  heroRange: 300,
  heroFireInterval: 0.22,
  heroRollDuration: 0.24,
  heroRollCooldown: 1.15,
  heroRollSpeed: 640,
  heroRespawnSec: 3.0,
  dayTargetCount: 3,
};

const GAME_MODES = [
  {
    id: 'classic',
    name: '经典守岛',
    badge: '3天3夜',
    icon: '🏝️',
    desc: '白天找词建风车炮塔，夜晚守潮斩大魔王',
    accent: '#38BDF8',
  },
  {
    id: 'endless',
    name: '无尽割草',
    badge: '冲波数榜',
    icon: '♾️',
    desc: '怪潮无限递增 + 词条无限叠满，越打越爽',
    accent: '#F97316',
  },
  {
    id: 'blitz',
    name: '极速突袭',
    badge: '2分钟爽刷',
    icon: '⚡',
    desc: '120秒高密度单词怪潮 + 狂热连击冲高分',
    accent: '#84CC16',
  },
];

const HERO_WEAPONS = [
  {
    id: 'blaster',
    name: '彩墨连发枪',
    icon: '🔫',
    sprite: 'assets/sprites/weapons/wpn-1.png',
    tag: '高射速均衡',
    desc: '18发弹匣连发彩墨弹，找词秒满弹药',
    fireInterval: 0.21,
    dmg: 16,
    speed: 690,
    range: 320,
    magSize: 18,
    reloadSec: 1.1,
    color: '#00D2FF',
  },
  {
    id: 'boomerang',
    name: '回旋彩墨镖',
    icon: '🌀',
    sprite: 'assets/sprites/weapons/wpn-2.png',
    tag: '往返穿透',
    desc: '8发大容量回旋镖，去程回程双段穿透整排敌怪',
    fireInterval: 0.44,
    dmg: 23,
    speed: 560,
    range: 360,
    magSize: 8,
    reloadSec: 1.05,
    color: '#F97316',
  },
  {
    id: 'lightning',
    name: '连锁闪电笔',
    icon: '⚡',
    sprite: 'assets/sprites/weapons/wpn-3.png',
    tag: '3链传导',
    desc: '12发瞬发高压闪电链跳弹 3 怪，遇冰触发超导',
    fireInterval: 0.36,
    dmg: 20,
    speed: 999,
    range: 340,
    magSize: 12,
    reloadSec: 1.15,
    color: '#FACC15',
  },
  {
    id: 'frost_wand',
    name: '寒冰星辰杖',
    icon: '❄️',
    sprite: 'assets/sprites/weapons/wpn-4.png',
    tag: '范围减速',
    desc: '10发冰霜星辰球范围减速溅射，破盾控场首选',
    fireInterval: 0.38,
    dmg: 18,
    speed: 580,
    range: 330,
    magSize: 10,
    reloadSec: 1.15,
    color: '#38BDF8',
  },
];

const PERK_POOL = [
  { id: 'multishot', name: '多叉齐射', icon: '🔱', category: '弹幕', maxStack: 3, color: '#0284C7', desc: '每层额外射出 +1 发扇形弹道（单发伤害略微均衡）' },
  { id: 'homing', name: '彩虹追踪弹', icon: '🌈', category: '弹幕', maxStack: 2, color: '#EC4899', desc: '飞行弹幕自动弯道追踪附近敌怪，不放跑一只' },
  { id: 'chain_bolt', name: '闪电链附魔', icon: '⚡', category: '元素', maxStack: 3, color: '#EAB308', desc: '所有攻击命中后跳弹传导 2 名周围敌人' },
  { id: 'fish_drone', name: '小鱼无人机', icon: '🐠', category: '召唤', maxStack: 3, color: '#F97316', desc: '召唤 1 只绕身护卫小橙鱼自动开火索敌' },
  { id: 'shatter', name: '碎冰爆破', icon: '🧊', category: '元素', maxStack: 2, color: '#38BDF8', desc: '击中减速敌人触发冰晶碎裂，造成 60% 范围溅射' },
  { id: 'rapid_fire', name: '狂热连射', icon: '🔥', category: '攻速', maxStack: 3, color: '#EF4444', desc: '攻击速度 +22%、移动速度 +10%' },
  { id: 'thorn_wall', name: '荆棘护甲墙', icon: '🌵', category: '塔防', maxStack: 2, color: '#84CC16', desc: '所有城墙与基地反伤靠近攻击的怪物，且耐久 +25%' },
  { id: 'tower_overclock', name: '炮塔超频', icon: '⚙️', category: '塔防', maxStack: 3, color: '#6366F1', desc: '全部防御塔射速 +25%、射程 +16%、风车增产' },
  { id: 'word_crit', name: '学霸暴击', icon: '🎓', category: '词学', maxStack: 3, color: '#8B5CF6', desc: '暴击率 +20%，找对单词资源与积分掉落 +30%' },
  { id: 'dash_nova', name: '翻滚新星', icon: '💫', category: '身法', maxStack: 2, color: '#06B6D4', desc: '翻滚冲刺起点与终点各爆出彩墨冲击波震伤敌怪' },
  { id: 'giant_magnet', name: '全域磁吸', icon: '🧲', category: '收集', maxStack: 2, color: '#F59E0B', desc: '全岛木晶自动超远磁吸，拾取同时回复 2 点体力' },
  { id: 'vamp_combo', name: '战意续航', icon: '💖', category: '续航', maxStack: 2, color: '#F43F5E', desc: '每找对 1 个单词或连击消灭 6 怪回复主角 8 HP 与基地 15 HP' },
  { id: 'big_mag', name: '扩容墨匣', icon: '🔋', category: '弹药', maxStack: 3, color: '#0EA5E9', desc: '武器弹匣容量 +6 发，连续射击更持久' },
  { id: 'fast_reload', name: '瞬息换弹', icon: '💨', category: '弹药', maxStack: 2, color: '#14B8A6', desc: '换弹速度提升 35%，换弹完成震出一圈清怪波' },
  { id: 'word_overload', name: '词能狂热', icon: '🌟', category: '弹药', maxStack: 2, color: '#F59E0B', desc: '每次找对单词获得 4 秒无限弹药与 +35% 攻速暴走' },
  { id: 'tower_battery', name: '词能蓄电池', icon: '🔌', category: '塔防', maxStack: 2, color: '#22C55E', desc: '炮塔词能上限 +45%、开火耗能 -25%，更耐守夜' },
  { id: 'shield_breaker', name: '破盾重击', icon: '🔨', category: '战术', maxStack: 2, color: '#E11D48', desc: '对词盾护法与大魔王 Boss 造成额外 +45% 破甲伤害' },
  { id: 'ricochet', name: '彩墨弹跳', icon: '🎾', category: '弹幕', maxStack: 2, color: '#A855F7', desc: '命中后向最近第 2 名敌人弹射一枚彩墨弹' },
  { id: 'frost_trail', name: '翻滚冰径', icon: '🛷', category: '身法', maxStack: 2, color: '#38BDF8', desc: '翻滚路径留下 3 秒冰霜足迹，减速追击敌群' },
  { id: 'lucky_crate', name: '空投召唤师', icon: '🎁', category: '词学', maxStack: 2, color: '#EC4899', desc: '夜间单词金宝箱刷新提速 30%，破箱额外回血并充能' },
];

const BUILDINGS = {
  wall: {
    id: 'wall',
    name: '彩墨城墙',
    icon: '🧱',
    shortDesc: '高血量阻挡怪潮，护住哨塔与基地',
    accent: '#F97316',
    radius: 36,
    levels: [
      { lv: 1, wood: 10, crystal: 0, hp: 260, range: 0, dmg: 0, rate: 0, slow: 0, splash: 0 },
      { lv: 2, wood: 16, crystal: 6, hp: 440, range: 0, dmg: 0, rate: 0, slow: 0, splash: 0 },
      { lv: 3, wood: 24, crystal: 14, hp: 700, range: 0, dmg: 0, rate: 0, slow: 0, splash: 0 },
    ],
  },
  turret: {
    id: 'turret',
    name: '水枪哨塔',
    icon: '🔫',
    shortDesc: '自动索敌射出连发彩墨弹守夜',
    accent: '#0284C7',
    radius: 34,
    levels: [
      { lv: 1, wood: 12, crystal: 8, hp: 160, range: 330, dmg: 20, rate: 0.68, slow: 0, splash: 0, energyCost: 2.2 },
      { lv: 2, wood: 18, crystal: 14, hp: 250, range: 365, dmg: 30, rate: 0.52, slow: 0, splash: 0, energyCost: 2.2 },
      { lv: 3, wood: 26, crystal: 22, hp: 360, range: 405, dmg: 40, rate: 0.4, slow: 0, splash: 26, energyCost: 2.6 },
    ],
    branches: {
      spread: { id: 'spread', name: '三联散射炮', icon: '🎆', desc: '一次连射 3 发扇形彩墨弹清群怪' },
      sniper: { id: 'sniper', name: '穿透激光炮', icon: '⚡', desc: '高伤直线激光贯通整排怪物与 Boss' },
    },
  },
  frost: {
    id: 'frost',
    name: '寒冰减速塔',
    icon: '❄️',
    shortDesc: '释放冰霜星环减速大片怪潮并溅射',
    accent: '#38BDF8',
    radius: 34,
    levels: [
      { lv: 1, wood: 10, crystal: 12, hp: 170, range: 270, dmg: 13, rate: 1.08, slow: 0.45, splash: 75, energyCost: 3.0 },
      { lv: 2, wood: 16, crystal: 18, hp: 260, range: 310, dmg: 19, rate: 0.88, slow: 0.55, splash: 95, energyCost: 3.0 },
      { lv: 3, wood: 24, crystal: 28, hp: 380, range: 350, dmg: 26, rate: 0.72, slow: 0.65, splash: 118, energyCost: 3.4 },
    ],
    branches: {
      nova: { id: 'nova', name: '极寒新星塔', icon: '❄️', desc: '超大冰环强力减速并概率冰冻定身敌怪' },
      storm: { id: 'storm', name: '冰雷连锁塔', icon: '🌩️', desc: '冰霜溅射同时跳弹 3 链高压闪电' },
    },
  },
  windmill: {
    id: 'windmill',
    name: '阳光风车',
    icon: '🎡',
    shortDesc: '每 10 秒与每夜自动生产木晶（夜晚易被偷袭）',
    accent: '#84CC16',
    radius: 34,
    levels: [
      { lv: 1, wood: 12, crystal: 6, hp: 140, range: 0, dmg: 0, rate: 10, slow: 0, splash: 0, incomeWood: 8, incomeCrystal: 6 },
      { lv: 2, wood: 18, crystal: 12, hp: 210, range: 0, dmg: 0, rate: 9, slow: 0, splash: 0, incomeWood: 14, incomeCrystal: 10 },
      { lv: 3, wood: 26, crystal: 18, hp: 300, range: 0, dmg: 0, rate: 8, slow: 0, splash: 0, incomeWood: 22, incomeCrystal: 16 },
    ],
  },
};

const BUILD_PADS = [
  { id: 'pad_n', label: '北门基座', x: 1200, y: 560, hintType: 'turret' },
  { id: 'pad_s', label: '南门基座', x: 1200, y: 1040, hintType: 'wall' },
  { id: 'pad_w', label: '西门基座', x: 940, y: 800, hintType: 'wall' },
  { id: 'pad_e', label: '东门基座', x: 1460, y: 800, hintType: 'turret' },
  { id: 'pad_nw', label: '西北角台', x: 1010, y: 620, hintType: 'frost' },
  { id: 'pad_ne', label: '东北角台', x: 1390, y: 620, hintType: 'wall' },
  { id: 'pad_sw', label: '西南角台', x: 1010, y: 980, hintType: 'turret' },
  { id: 'pad_se', label: '东南角台', x: 1390, y: 980, hintType: 'frost' },
];

const ENEMY_ARCHETYPES = {
  slime: {
    id: 'slime',
    name: '墨水史莱姆',
    hp: 46,
    speed: 105,
    dmg: 14,
    attackRate: 1.1,
    radius: 22,
    range: 40,
    woodDrop: 4,
    crystalDrop: 2,
  },
  imp: {
    id: 'imp',
    name: '墨翼小妖',
    hp: 34,
    speed: 158,
    dmg: 11,
    attackRate: 0.9,
    radius: 20,
    range: 140,
    woodDrop: 3,
    crystalDrop: 4,
  },
  boss: {
    id: 'boss',
    name: '墨水大魔王',
    hp: 760,
    speed: 78,
    dmg: 32,
    attackRate: 1.6,
    radius: 48,
    range: 86,
    woodDrop: 30,
    crystalDrop: 30,
  },
  shield_brute: {
    id: 'shield_brute',
    name: '词盾护法',
    hp: 120,
    speed: 74,
    dmg: 20,
    attackRate: 1.25,
    radius: 28,
    range: 46,
    towerDmgMult: 0.22,
    woodDrop: 9,
    crystalDrop: 7,
  },
  sapper: {
    id: 'sapper',
    name: '拆塔爆破球',
    hp: 42,
    speed: 175,
    dmg: 55,
    attackRate: 0.8,
    radius: 20,
    range: 40,
    targetPriority: 'tower',
    woodDrop: 5,
    crystalDrop: 6,
  },
};

  return { SUBJECT_PACKS, DIFFICULTIES, WORLD_CONFIG, GAME_MODES, HERO_WEAPONS, PERK_POOL, BUILDINGS, BUILD_PADS, ENEMY_ARCHETYPES };
  })();

  // ==================== js/memory.js ====================
  const __memory = (function () {
  const { createEmptyCard, fsrs, generatorParameters, Rating } = __tsFsrs;
  const { UNITS, ALL_WORDS, WORD_MAP } = __wordsG3;
/**
 * 《小鱼岛守卫战 · Word Knight》词库调度与 FSRS-6 记忆引擎 (纯 ESM)
 * - 基于 ts-fsrs (FSRS-6) 的单词调度与错词巩固
 * - 本地持久化 Key: xiaoyu_island_defense_v1（含 file:/// 禁用 localStorage 内存降级）
 * - 人教版 PEP 小学三年级英语上下册 8 单元 135 词调度、干扰项与易错字母高亮
 */



const STORAGE_KEY = 'xiaoyu_island_defense_v1';

const fsrsParams = generatorParameters({
  enable_fuzz: true,
  enable_short_term: true,
});
const scheduler = fsrs(fsrsParams);

const UNIT_MAP = new Map(UNITS.map((unit) => [unit.id, unit]));
const VALID_DIFFICULTIES = new Set(['relaxed', 'standard', 'hero', 'easy', 'normal', 'hard']);
const VALID_GAME_MODES = new Set(['classic', 'endless', 'blitz']);
const VALID_WEAPONS = new Set(['blaster', 'boomerang', 'lightning', 'frost_wand']);

let memoryFallbackRaw = null;

function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getStorage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function inferTrickyPart(en) {
  const cleanEn = String(en || '').trim();
  if (!cleanEn) return '';
  const lower = cleanEn.toLowerCase();
  const match = lower.match(/(tion|igh|ear|air|oo|ee|ea|ai|ay|oa|ow|ou|ch|sh|th|ph|ck|qu|[aeiou]{2}|[aeiou])/);
  if (match) {
    const idx = match.index ?? 0;
    return cleanEn.slice(idx, idx + match[0].length);
  }
  if (cleanEn.length >= 3) return cleanEn.slice(1, 3);
  return cleanEn.slice(0, 1);
}

function formatWord(word) {
  if (!word) return null;
  return {
    id: word.id,
    unitId: word.unitId,
    en: word.en,
    zh: word.zh,
    phonetic: word.phonetic || '',
    emoji: word.emoji || '✨',
    syllables: Array.isArray(word.syllables) && word.syllables.length > 0 ? [...word.syllables] : [word.en],
    tricky: word.tricky || inferTrickyPart(word.en),
    example: word.example || '',
    exampleZh: word.exampleZh || '',
  };
}

function hydrateCard(rawCard) {
  const empty = createEmptyCard();
  if (!rawCard || typeof rawCard !== 'object') {
    return empty;
  }
  const src = rawCard.card && typeof rawCard.card === 'object' ? rawCard.card : rawCard;
  const dueDate = src.due ? new Date(src.due) : empty.due;
  const lastReviewDate = src.last_review ? new Date(src.last_review) : undefined;
  return {
    ...empty,
    ...src,
    due: Number.isNaN(dueDate.getTime()) ? empty.due : dueDate,
    last_review:
      lastReviewDate && !Number.isNaN(lastReviewDate.getTime()) ? lastReviewDate : undefined,
  };
}

function serializeCard(card) {
  return {
    ...card,
    due: card.due instanceof Date ? card.due.toISOString() : card.due,
    last_review:
      card.last_review instanceof Date ? card.last_review.toISOString() : card.last_review,
  };
}

function ensureProfileShape(raw) {
  const safe = raw && typeof raw === 'object' ? raw : {};
  const today = getLocalDateKey();
  const storedDate = typeof safe.todayDate === 'string' && safe.todayDate ? safe.todayDate : today;
  const isSameDay = storedDate === today;

  const wrongIdSet = new Set();
  if (Array.isArray(safe.wrongIds)) {
    for (const id of safe.wrongIds) {
      if (typeof id === 'string' && WORD_MAP.has(id)) {
        wrongIdSet.add(id);
      }
    }
  }

  const rawWrongStats = safe.wrongStats && typeof safe.wrongStats === 'object' ? safe.wrongStats : {};
  const wrongStats = {};
  for (const [id, stat] of Object.entries(rawWrongStats)) {
    if (!WORD_MAP.has(id) || !stat || typeof stat !== 'object') continue;
    wrongStats[id] = {
      count: Math.max(0, Math.floor(Number(stat.count) || 0)),
      lastWrongAt: Number(stat.lastWrongAt) || 0,
      correctStreak: Math.max(0, Math.floor(Number(stat.correctStreak) || 0)),
    };
  }

  const rawCards = safe.cards && typeof safe.cards === 'object' ? safe.cards : {};
  const cards = {};
  for (const [id, cardData] of Object.entries(rawCards)) {
    if (!cardData || typeof cardData !== 'object') continue;
    cards[id] = serializeCard(hydrateCard(cardData));
  }

  const unlockedSubjectsSet = new Set(['en-g3']);
  if (Array.isArray(safe.unlockedSubjects)) {
    for (const subj of safe.unlockedSubjects) {
      if (typeof subj === 'string' && subj.trim()) {
        unlockedSubjectsSet.add(subj.trim());
      }
    }
  }

  const rawDifficulty = String(safe.difficulty || 'standard');
  const difficulty = VALID_DIFFICULTIES.has(rawDifficulty) ? rawDifficulty : 'standard';

  const rawUnitScope = String(safe.unitScope || 'all');
  const unitScope = rawUnitScope === 'all' || UNIT_MAP.has(rawUnitScope) ? rawUnitScope : 'all';

  const rawGameMode = String(safe.gameMode || 'classic');
  const gameMode = VALID_GAME_MODES.has(rawGameMode) ? rawGameMode : 'classic';

  const rawWeaponId = String(safe.weaponId || 'blaster');
  const weaponId = VALID_WEAPONS.has(rawWeaponId) ? rawWeaponId : 'blaster';

  return {
    version: 2,
    xp: Math.max(0, Math.floor(Number(safe.xp) || 0)),
    coins: Math.max(0, Math.floor(Number(safe.coins) || 0)),
    difficulty,
    unitScope,
    gameMode,
    weaponId,
    bestEndlessWave: Math.max(0, Math.floor(Number(safe.bestEndlessWave) || 0)),
    bestBlitzScore: Math.max(0, Math.floor(Number(safe.bestBlitzScore) || 0)),
    soundMuted: Boolean(safe.soundMuted),
    bgmOn: Boolean(safe.bgmOn),
    bestStars: Math.max(0, Math.min(3, Math.floor(Number(safe.bestStars) || 0))),
    clearedRuns: Math.max(0, Math.floor(Number(safe.clearedRuns) || 0)),
    todayDate: today,
    todayPracticed: isSameDay ? Math.max(0, Math.floor(Number(safe.todayPracticed) || 0)) : 0,
    totalCorrect: Math.max(0, Math.floor(Number(safe.totalCorrect) || 0)),
    totalWrong: Math.max(0, Math.floor(Number(safe.totalWrong) || 0)),
    wrongIds: Array.from(wrongIdSet),
    wrongStats,
    cards,
    unlockedSubjects: Array.from(unlockedSubjectsSet),
  };
}

function loadProfile() {
  let raw = null;
  const storage = getStorage();
  if (storage) {
    try {
      raw = storage.getItem(STORAGE_KEY);
    } catch {
      raw = memoryFallbackRaw;
    }
  } else {
    raw = memoryFallbackRaw;
  }

  if (!raw) {
    return ensureProfileShape(null);
  }

  try {
    const parsed = JSON.parse(raw);
    return ensureProfileShape(parsed);
  } catch {
    return ensureProfileShape(null);
  }
}

function saveProfile(profile) {
  const normalized = ensureProfileShape(profile);
  const raw = JSON.stringify(normalized);
  memoryFallbackRaw = raw;
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(STORAGE_KEY, raw);
    } catch {
      // file:/// 或隐私模式下禁用 localStorage 时保留内存降级副本
    }
  }
  return normalized;
}

function getUnits() {
  return UNITS;
}

function getWordById(id) {
  if (!id) return null;
  const word = WORD_MAP.get(String(id));
  return formatWord(word);
}

function getScopedPool(unitScope = 'all') {
  if (unitScope && unitScope !== 'all' && UNIT_MAP.has(unitScope)) {
    return UNIT_MAP.get(unitScope).words;
  }
  return ALL_WORDS;
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickBountyWord(unitScope = 'all', excludeIds = []) {
  const pool = getScopedPool(unitScope);
  if (pool.length === 0) return null;

  const excludeSet = new Set(Array.isArray(excludeIds) ? excludeIds : Array.from(excludeIds || []));
  let candidates = pool.filter((w) => !excludeSet.has(w.id));
  if (candidates.length === 0) {
    const lastExcluded = Array.isArray(excludeIds) && excludeIds.length > 0
      ? excludeIds[excludeIds.length - 1]
      : null;
    candidates = pool.length > 1 && lastExcluded
      ? pool.filter((w) => w.id !== lastExcluded)
      : pool;
  }

  const profile = loadProfile();
  const wrongSet = new Set(profile.wrongIds);
  const nowMs = Date.now();

  const weighted = candidates.map((word) => {
    const rawCard = profile.cards[word.id];
    const card = rawCard ? hydrateCard(rawCard) : null;
    const wrongCount = profile.wrongStats[word.id]?.count || 0;
    const isWrong = wrongSet.has(word.id);
    const isSeen = Boolean(card && card.reps > 0);
    const isDue = Boolean(card && isSeen && card.due.getTime() <= nowMs);

    let weight = 1;
    if (isWrong) {
      weight = 10 + Math.min(8, wrongCount * 2);
      if (isDue) weight += 4;
    } else if (isDue) {
      weight = 7;
    } else if (!isSeen) {
      weight = 3;
    } else {
      weight = 1;
    }

    return { word, weight };
  });

  const totalWeight = weighted.reduce((sum, item) => sum + item.weight, 0);
  if (totalWeight <= 0) {
    return formatWord(candidates[Math.floor(Math.random() * candidates.length)]);
  }

  let r = Math.random() * totalWeight;
  for (const item of weighted) {
    r -= item.weight;
    if (r <= 0) {
      return formatWord(item.word);
    }
  }

  return formatWord(weighted[weighted.length - 1].word);
}

function pickDistractors(targetWord, count = 2, unitScope = 'all') {
  const targetCount = Math.max(0, Math.floor(Number(count) || 2));
  if (targetCount === 0) return [];

  const resolvedTarget =
    typeof targetWord === 'string'
      ? WORD_MAP.get(targetWord) || ALL_WORDS.find((w) => w.en.toLowerCase() === targetWord.toLowerCase())
      : targetWord;

  const targetEnLower = String(resolvedTarget?.en || '').trim().toLowerCase();
  const targetZh = String(resolvedTarget?.zh || '').trim();
  const preferredUnitId =
    resolvedTarget?.unitId && UNIT_MAP.has(resolvedTarget.unitId)
      ? resolvedTarget.unitId
      : unitScope !== 'all' && UNIT_MAP.has(unitScope)
        ? unitScope
        : null;

  const usedEn = new Set(targetEnLower ? [targetEnLower] : []);
  const usedZh = new Set(targetZh ? [targetZh] : []);
  const picked = [];

  const tryPickFrom = (list) => {
    for (const candidate of shuffleArray(list)) {
      if (picked.length >= targetCount) break;
      const enLower = String(candidate.en || '').trim().toLowerCase();
      const zhTrim = String(candidate.zh || '').trim();
      if (!enLower || !zhTrim) continue;
      if (usedEn.has(enLower) || usedZh.has(zhTrim)) continue;
      usedEn.add(enLower);
      usedZh.add(zhTrim);
      picked.push(formatWord(candidate));
    }
  };

  if (preferredUnitId) {
    tryPickFrom(UNIT_MAP.get(preferredUnitId).words);
  }
  if (picked.length < targetCount && unitScope !== 'all' && UNIT_MAP.has(unitScope)) {
    tryPickFrom(UNIT_MAP.get(unitScope).words);
  }
  if (picked.length < targetCount) {
    tryPickFrom(ALL_WORDS);
  }

  return picked;
}

function recordReview(wordId, isCorrect) {
  const id = String(wordId || '');
  const profile = loadProfile();
  const now = new Date();
  const currentCard = hydrateCard(profile.cards[id]);
  const rating = isCorrect ? Rating.Good : Rating.Again;
  const scheduled = scheduler.next(currentCard, now, rating);

  profile.cards[id] = serializeCard(scheduled.card);
  profile.todayPracticed += 1;

  const existingStat = profile.wrongStats[id] || {
    count: 0,
    lastWrongAt: 0,
    correctStreak: 0,
  };

  let masteredFromWrong = false;

  if (isCorrect) {
    profile.totalCorrect += 1;
    if (existingStat.count > 0 || profile.wrongIds.includes(id)) {
      existingStat.correctStreak += 1;
      profile.wrongStats[id] = existingStat;
      if (existingStat.correctStreak >= 2) {
        profile.wrongIds = profile.wrongIds.filter((item) => item !== id);
        masteredFromWrong = true;
      }
    }
  } else {
    profile.totalWrong += 1;
    existingStat.count += 1;
    existingStat.lastWrongAt = now.getTime();
    existingStat.correctStreak = 0;
    profile.wrongStats[id] = existingStat;
    profile.wrongIds = [id, ...profile.wrongIds.filter((item) => item !== id)];
  }

  saveProfile(profile);

  return {
    wordId: id,
    isCorrect: Boolean(isCorrect),
    card: scheduled.card,
    wrongCount: profile.wrongStats[id]?.count || 0,
    mastered: masteredFromWrong || !profile.wrongIds.includes(id),
  };
}

function getWrongWords() {
  const profile = loadProfile();
  const list = [];
  for (const id of profile.wrongIds) {
    const word = WORD_MAP.get(id);
    if (!word) continue;
    const stat = profile.wrongStats[id];
    list.push({
      ...formatWord(word),
      wrongCount: Math.max(1, stat?.count || 1),
      lastWrongAt: stat?.lastWrongAt || 0,
      correctStreak: stat?.correctStreak || 0,
    });
  }
  list.sort((a, b) => {
    if (b.lastWrongAt !== a.lastWrongAt) return b.lastWrongAt - a.lastWrongAt;
    return b.wrongCount - a.wrongCount;
  });
  return list;
}

function removeWrongWord(wordId) {
  const id = String(wordId || '');
  const profile = loadProfile();
  profile.wrongIds = profile.wrongIds.filter((item) => item !== id);
  if (profile.wrongStats[id]) {
    profile.wrongStats[id].correctStreak = Math.max(2, profile.wrongStats[id].correctStreak || 0);
  }
  saveProfile(profile);
  return getWrongWords();
}

function clearWrongWords() {
  const profile = loadProfile();
  profile.wrongIds = [];
  saveProfile(profile);
  return [];
}

function recordRunSummary({
  victory = false,
  mode = 'classic',
  dayReached = 1,
  waveReached = 0,
  blitzScore = 0,
  kills = 0,
  wordsCollected = 0,
  wrongWordIds = [],
  stars = 0,
  xp,
  coins,
} = {}) {
  const profile = loadProfile();
  const safeDays = Math.max(1, Math.floor(Number(dayReached) || 1));
  const safeWave = Math.max(0, Math.floor(Number(waveReached) || 0));
  const safeBlitz = Math.max(0, Math.floor(Number(blitzScore) || 0));
  const safeKills = Math.max(0, Math.floor(Number(kills) || 0));
  const safeWords = Math.max(0, Math.floor(Number(wordsCollected) || 0));
  const clampedStars = victory ? Math.max(1, Math.min(3, Math.round(Number(stars) || 1))) : 0;

  const earnedXp = Number.isFinite(xp)
    ? Math.max(0, Math.floor(xp))
    : Math.max(10, safeKills * 4 + safeWords * 15 + safeDays * 20 + safeWave * 18 + (victory ? 60 : 0) + clampedStars * 20);
  const earnedCoins = Number.isFinite(coins)
    ? Math.max(0, Math.floor(coins))
    : Math.max(5, safeKills * 2 + safeWords * 8 + safeDays * 10 + safeWave * 10 + (victory ? 40 : 0) + clampedStars * 15);

  profile.xp += earnedXp;
  profile.coins += earnedCoins;

  if (mode === 'endless') {
    profile.bestEndlessWave = Math.max(profile.bestEndlessWave || 0, safeWave || safeDays);
  } else if (mode === 'blitz') {
    profile.bestBlitzScore = Math.max(profile.bestBlitzScore || 0, safeBlitz);
  }

  if (victory) {
    profile.clearedRuns += 1;
    profile.bestStars = Math.max(profile.bestStars, clampedStars);
  }

  saveProfile(profile);

  return {
    victory: Boolean(victory),
    mode,
    dayReached: safeDays,
    waveReached: safeWave,
    blitzScore: safeBlitz,
    kills: safeKills,
    wordsCollected: safeWords,
    wrongWordIds: Array.isArray(wrongWordIds) ? [...wrongWordIds] : [],
    stars: clampedStars,
    earnedXp,
    earnedCoins,
    xp: profile.xp,
    coins: profile.coins,
    clearedRuns: profile.clearedRuns,
    bestStars: profile.bestStars,
    bestEndlessWave: profile.bestEndlessWave,
    bestBlitzScore: profile.bestBlitzScore,
  };
}

function getStats() {
  const profile = loadProfile();
  const totalAttempts = profile.totalCorrect + profile.totalWrong;
  const accuracy = totalAttempts > 0 ? Math.round((profile.totalCorrect / totalAttempts) * 100) : 0;

  let seenCount = 0;
  let masteredCount = 0;
  const wrongSet = new Set(profile.wrongIds);
  for (const word of ALL_WORDS) {
    const rawCard = profile.cards[word.id];
    if (rawCard && Number(rawCard.reps) > 0) {
      seenCount += 1;
      if (!wrongSet.has(word.id)) {
        masteredCount += 1;
      }
    }
  }

  return {
    todayDate: profile.todayDate,
    todayPracticed: profile.todayPracticed,
    totalCorrect: profile.totalCorrect,
    totalWrong: profile.totalWrong,
    accuracy,
    wrongCount: profile.wrongIds.length,
    bestStars: profile.bestStars,
    bestEndlessWave: profile.bestEndlessWave || 0,
    bestBlitzScore: profile.bestBlitzScore || 0,
    clearedRuns: profile.clearedRuns,
    xp: profile.xp,
    coins: profile.coins,
    seenCount,
    masteredCount,
    totalWords: ALL_WORDS.length,
  };
}

function getTrickyParts(en, tricky) {
  const word = String(en || '');
  if (!word) {
    return { prefix: '', highlight: '', suffix: '' };
  }

  const needle = String(tricky || '').trim();
  if (needle) {
    const idx = word.toLowerCase().indexOf(needle.toLowerCase());
    if (idx >= 0) {
      return {
        prefix: word.slice(0, idx),
        highlight: word.slice(idx, idx + needle.length),
        suffix: word.slice(idx + needle.length),
      };
    }
  }

  // 无匹配时高亮中间字母
  const midIdx = Math.floor((word.length - 1) / 2);
  return {
    prefix: word.slice(0, midIdx),
    highlight: word.slice(midIdx, midIdx + 1),
    suffix: word.slice(midIdx + 1),
  };
}

/**
 * 活水词库调度器（无尽扩容 + 错词慢回炉）：
 * - 单单元开局连对 2 轮（且无待回炉错词）自动解锁扩容下一单元
 * - 答错词进入冷却回炉队列，隔 3 题后温柔重考，连续答对 2 次彻底巩固
 */
function createSessionWordDirector(initialUnitScope = 'all') {
  const allMode = !initialUnitScope || initialUnitScope === 'all' || !UNIT_MAP.has(initialUnitScope);
  const orderedUnitIds = UNITS.map((u) => u.id);
  const unlockedUnitIds = allMode ? [...orderedUnitIds] : [initialUnitScope];
  const sessionWordCorrect = new Map();
  const rehearsalQueue = []; // [{ id, cooldown, streak }]
  let pendingExpandedUnit = null;

  const getActivePool = () => {
    const words = [];
    for (const uid of unlockedUnitIds) {
      const u = UNIT_MAP.get(uid);
      if (u && Array.isArray(u.words)) words.push(...u.words);
    }
    return words.length > 0 ? words : ALL_WORDS;
  };

  const checkAutoExpand = () => {
    if (allMode || unlockedUnitIds.length >= orderedUnitIds.length) return null;
    if (rehearsalQueue.length > 0) return null;

    const latestUnitId = unlockedUnitIds[unlockedUnitIds.length - 1];
    const latestUnit = UNIT_MAP.get(latestUnitId);
    if (!latestUnit || !Array.isArray(latestUnit.words) || latestUnit.words.length === 0) return null;

    let mastered = 0;
    for (const w of latestUnit.words) {
      if ((sessionWordCorrect.get(w.id) || 0) >= 2) mastered += 1;
    }
    const allTwoRounds = mastered >= latestUnit.words.length;
    if (!allTwoRounds) return null;

    // 顺延解锁下一个尚未解锁的单元（循环顺序覆盖全部 8 单元）
    const startIdx = orderedUnitIds.indexOf(latestUnitId);
    for (let step = 1; step < orderedUnitIds.length; step++) {
      const nextId = orderedUnitIds[(startIdx + step) % orderedUnitIds.length];
      if (!unlockedUnitIds.includes(nextId)) {
        unlockedUnitIds.push(nextId);
        const nextUnit = UNIT_MAP.get(nextId);
        pendingExpandedUnit = nextUnit
          ? { id: nextUnit.id, unitLabel: nextUnit.unitLabel, title: nextUnit.title }
          : null;
        return pendingExpandedUnit;
      }
    }
    return null;
  };

  function getProgress() {
    const latestUnitId = unlockedUnitIds[unlockedUnitIds.length - 1];
    const latestUnit = UNIT_MAP.get(latestUnitId);
    let masteredInUnit = 0;
    const totalInUnit = latestUnit?.words?.length || 0;
    if (latestUnit?.words) {
      for (const w of latestUnit.words) {
        if ((sessionWordCorrect.get(w.id) || 0) >= 2) masteredInUnit += 1;
      }
    }
    return {
      allMode,
      unlockedCount: unlockedUnitIds.length,
      totalUnits: orderedUnitIds.length,
      currentUnitId: latestUnitId,
      currentUnitLabel: allMode ? '全册活水' : latestUnit?.unitLabel || 'Unit',
      currentUnitTitle: allMode ? 'PEP 三年级全册' : latestUnit?.title || '',
      masteredInUnit,
      totalInUnit,
      rehearsalCount: rehearsalQueue.length,
    };
  }

  function nextBountyWord(excludeIds = []) {
    const excludeSet = new Set(Array.isArray(excludeIds) ? excludeIds : Array.from(excludeIds || []));

    // 1. 冷却递减并优先抽取到期回炉错词
    for (const item of rehearsalQueue) {
      item.cooldown -= 1;
    }
    const readyWrong = rehearsalQueue.find((item) => item.cooldown <= 0 && !excludeSet.has(item.id))
      || rehearsalQueue.find((item) => item.cooldown <= 0);
    if (readyWrong && WORD_MAP.has(readyWrong.id)) {
      const expanded = pendingExpandedUnit;
      pendingExpandedUnit = null;
      return {
        word: formatWord(WORD_MAP.get(readyWrong.id)),
        isRehearsal: true,
        expandedUnit: expanded,
        progress: getProgress(),
      };
    }

    // 2. 从当前已解锁词池优先挑本局掌握次数 < 2 的新词/生词
    const pool = getActivePool();
    let candidates = pool.filter((w) => !excludeSet.has(w.id));
    if (candidates.length === 0) {
      const lastId = Array.isArray(excludeIds) && excludeIds.length > 0 ? excludeIds[excludeIds.length - 1] : null;
      candidates = pool.length > 1 && lastId ? pool.filter((w) => w.id !== lastId) : pool;
    }

    const unmastered = candidates.filter((w) => (sessionWordCorrect.get(w.id) || 0) < 2);
    const drawFrom = unmastered.length > 0 ? unmastered : candidates;

    const profile = loadProfile();
    const wrongSet = new Set(profile.wrongIds);
    const nowMs = Date.now();
    const weighted = drawFrom.map((w) => {
      const sessDone = sessionWordCorrect.get(w.id) || 0;
      const card = profile.cards[w.id] ? hydrateCard(profile.cards[w.id]) : null;
      const isDue = Boolean(card && card.reps > 0 && card.due.getTime() <= nowMs);
      let weight = sessDone === 0 ? 5 : sessDone === 1 ? 3 : 1;
      if (wrongSet.has(w.id)) weight += 4;
      if (isDue) weight += 3;
      return { word: w, weight };
    });

    const totalWeight = weighted.reduce((acc, it) => acc + it.weight, 0);
    let chosen = weighted[0].word;
    if (totalWeight > 0) {
      let r = Math.random() * totalWeight;
      for (const it of weighted) {
        r -= it.weight;
        if (r <= 0) {
          chosen = it.word;
          break;
        }
      }
    }

    const expanded = pendingExpandedUnit;
    pendingExpandedUnit = null;
    return {
      word: formatWord(chosen),
      isRehearsal: false,
      expandedUnit: expanded,
      progress: getProgress(),
    };
  }

  function recordSessionResult(wordId, isCorrect) {
    const id = String(wordId || '');
    const res = recordReview(id, isCorrect);
    if (!id) {
      return { ...res, expandedUnit: null, progress: getProgress() };
    }

    const idx = rehearsalQueue.findIndex((item) => item.id === id);
    if (isCorrect) {
      sessionWordCorrect.set(id, (sessionWordCorrect.get(id) || 0) + 1);
      if (idx >= 0) {
        rehearsalQueue[idx].streak += 1;
        if (rehearsalQueue[idx].streak >= 2) {
          rehearsalQueue.splice(idx, 1);
        } else {
          rehearsalQueue[idx].cooldown = 2;
        }
      }
    } else {
      if (idx >= 0) {
        rehearsalQueue[idx].cooldown = 3;
        rehearsalQueue[idx].streak = 0;
      } else {
        rehearsalQueue.push({ id, cooldown: 3, streak: 0 });
      }
    }

    const expandedUnit = checkAutoExpand();
    return {
      ...res,
      expandedUnit,
      progress: getProgress(),
    };
  }

  function pickDistractorsForSession(targetWord, count = 2) {
    return pickDistractors(targetWord, count, allMode ? 'all' : unlockedUnitIds[unlockedUnitIds.length - 1]);
  }

  return {
    nextBountyWord,
    recordSessionResult,
    pickDistractors: pickDistractorsForSession,
    getProgress,
    getUnlockedUnitIds: () => [...unlockedUnitIds],
  };
}

  return { UNITS, ALL_WORDS, WORD_MAP, loadProfile, saveProfile, getUnits, getWordById, pickBountyWord, pickDistractors, recordReview, getWrongWords, removeWrongWord, clearWrongWords, recordRunSummary, getStats, getTrickyParts, createSessionWordDirector };
  })();

  // ==================== js/audio.js ====================
  const __audio = (function () {
  const { WORD_AUDIO_MAP } = __wordAudioMap;
/**
 * 《小鱼岛守卫战 · Word Knight》音频与离线发音互斥子系统 (纯 ESM)
 * - 12 个 Kenney CC0 .ogg 音效预加载（Web Audio 优先，file:/// 或解码失败自动降级 HTMLAudio / 合成短音）
 * - 离线单词发音 WORD_AUDIO_MAP 正则路径拼接 + en-US speechSynthesis 防吞音降级
 * - 中英文单声道绝对互斥 + 静默开局（不自动读词或播中文旁白）
 * - 连击升调音阶 + 11 种动作塔防 Web Audio 合成音效
 * - 昼夜 / Boss 三变奏轻快马林巴 BGM + 调试状态接口 getDebugState()
 */



const SFX_WHITELIST = new Set([
  'click',
  'type',
  'error',
  'reload',
  'impact',
  'hurt',
  'shield',
  'combo',
  'support',
  'success',
  'failure',
  'low_health',
]);

const COMBO_FREQS = [523.25, 587.33, 659.25, 698.46]; // C5, D5, E5, F5
const SUNNY_CHORD = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6

const BGM_PATTERNS = {
  // 白天采集建设：明朗轻快 C 大调五声马林巴 (~107 BPM)
  day: {
    stepDur: 0.28,
    melodyGain: 0.052,
    bassGain: 0.03,
    wave: 'sine',
    melody: [
      523.25, 659.25, 783.99, 659.25,
      587.33, 783.99, 880.0, 783.99,
      659.25, 523.25, 587.33, 659.25,
      523.25, 0, 587.33, 659.25,
      783.99, 659.25, 523.25, 659.25,
      698.46, 587.33, 659.25, 783.99,
      880.0, 783.99, 659.25, 587.33,
      523.25, 659.25, 523.25, 0,
    ],
    bass: [
      261.63, 0, 392.0, 0,
      196.0, 0, 293.66, 0,
      220.0, 0, 329.63, 0,
      174.61, 0, 196.0, 0,
      261.63, 0, 392.0, 0,
      293.66, 0, 349.23, 0,
      196.0, 0, 293.66, 0,
      261.63, 0, 196.0, 0,
    ],
  },
  // 夜晚守卫怪潮：轻灵紧凑 A 小调/多利亚律动马林巴 (~122 BPM)
  night: {
    stepDur: 0.245,
    melodyGain: 0.05,
    bassGain: 0.034,
    wave: 'triangle',
    melody: [
      440.0, 523.25, 659.25, 523.25,
      493.88, 587.33, 659.25, 587.33,
      440.0, 659.25, 783.99, 659.25,
      587.33, 523.25, 493.88, 0,
      440.0, 523.25, 659.25, 880.0,
      783.99, 659.25, 587.33, 523.25,
      392.0, 493.88, 587.33, 659.25,
      523.25, 493.88, 440.0, 0,
    ],
    bass: [
      220.0, 0, 329.63, 220.0,
      196.0, 0, 293.66, 196.0,
      174.61, 0, 261.63, 174.61,
      196.0, 0, 246.94, 0,
      220.0, 0, 329.63, 220.0,
      174.61, 0, 261.63, 174.61,
      196.0, 0, 293.66, 196.0,
      220.0, 0, 164.81, 0,
    ],
  },
  // Boss 决战：活力俏皮进行曲风马林巴 (~136 BPM)
  boss: {
    stepDur: 0.22,
    melodyGain: 0.056,
    bassGain: 0.038,
    wave: 'triangle',
    melody: [
      523.25, 523.25, 659.25, 783.99,
      698.46, 659.25, 587.33, 659.25,
      523.25, 659.25, 880.0, 783.99,
      659.25, 587.33, 523.25, 0,
      587.33, 659.25, 783.99, 880.0,
      987.77, 880.0, 783.99, 659.25,
      587.33, 783.99, 659.25, 587.33,
      523.25, 783.99, 1046.5, 0,
    ],
    bass: [
      261.63, 392.0, 261.63, 392.0,
      293.66, 349.23, 196.0, 293.66,
      220.0, 329.63, 261.63, 392.0,
      196.0, 293.66, 261.63, 0,
      174.61, 261.63, 196.0, 293.66,
      220.0, 329.63, 246.94, 392.0,
      196.0, 293.66, 246.94, 293.66,
      261.63, 196.0, 261.63, 0,
    ],
  },
};

const hasWindow = typeof window !== 'undefined';

let ctx = null;
let masterGain = null;
let noiseBuffer = null;
let sfxPreloadPromise = null;
let fetchDecodeBlocked = false;

const sfxBuffers = new Map();
const htmlAudioPool = new Map();

let muted = false;
let bgmOn = false;
let bgmPhase = 'day';
let bgmTimer = null;
let bgmStep = 0;
let bgmNextTime = 0;
let bgmGain = null;

let lastVoiceAt = 0;
let currentVoiceAudio = null;
let currentWordAudio = null;

// 调试追踪字段（供 Playwright 验证）
let speakCount = 0;
let lastSpokenWord = '';
let lastAudioSrc = '';
let lastSfx = '';

function ensureContext() {
  if (!hasWindow) return null;
  if (ctx) return ctx;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  try {
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : 1;
    masterGain.connect(ctx.destination);
    return ctx;
  } catch {
    ctx = null;
    masterGain = null;
    return null;
  }
}

async function resumeContext() {
  const c = ensureContext();
  if (!c) return null;
  try {
    if (c.state === 'suspended') {
      await c.resume();
    }
  } catch {
    return null;
  }
  return c;
}

function getDestination(c) {
  return masterGain || c.destination;
}

function ensureNoiseBuffer(c) {
  if (noiseBuffer && noiseBuffer.sampleRate === c.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(c.sampleRate * 0.4);
  const buffer = c.createBuffer(1, length, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

async function loadSfxBuffer(name) {
  if (sfxBuffers.has(name)) return sfxBuffers.get(name);
  if (hasWindow && window.location && window.location.protocol === 'file:') {
    fetchDecodeBlocked = true;
    return null;
  }
  if (fetchDecodeBlocked || typeof fetch !== 'function') return null;
  const c = ensureContext();
  if (!c) return null;

  try {
    const res = await fetch(`assets/sfx/${name}.ogg`);
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    const buf = await c.decodeAudioData(arr);
    sfxBuffers.set(name, buf);
    return buf;
  } catch {
    if (hasWindow && window.location && window.location.protocol === 'file:') {
      fetchDecodeBlocked = true;
    }
    return null;
  }
}

function playHtmlAudioSfx(name, volume = 0.7, rate = 1) {
  if (!hasWindow || typeof Audio === 'undefined') return false;
  try {
    let pool = htmlAudioPool.get(name);
    if (!pool) {
      pool = [];
      htmlAudioPool.set(name, pool);
    }
    let el = pool.find((a) => a.paused || a.ended);
    if (!el) {
      el = new Audio(`assets/sfx/${name}.ogg`);
      el.preload = 'auto';
      if (pool.length < 4) pool.push(el);
    }
    el.currentTime = 0;
    el.volume = Math.max(0, Math.min(1, volume));
    el.playbackRate = Math.max(0.5, Math.min(2, rate));
    const p = el.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        playSynthSfxFallback(name);
      });
    }
    return true;
  } catch {
    return false;
  }
}

function playSynthSfxFallback(name) {
  const c = ensureContext();
  if (!c) return;
  if (c.state === 'suspended') {
    c.resume().catch(() => {});
  }
  const now = c.currentTime;
  const freqMap = {
    click: [660, 880, 0.05],
    type: [520, 620, 0.04],
    error: [260, 180, 0.14],
    reload: [360, 540, 0.12],
    impact: [320, 140, 0.11],
    hurt: [240, 120, 0.16],
    shield: [440, 660, 0.15],
    combo: [587, 880, 0.14],
    support: [523, 784, 0.16],
    success: [523, 1046, 0.22],
    failure: [330, 196, 0.24],
    low_health: [440, 330, 0.14],
  };
  const [f1, f2, dur] = freqMap[name] || [480, 600, 0.08];
  try {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f1, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2), now + dur);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(getDestination(c));
    osc.start(now);
    osc.stop(now + dur + 0.02);
  } catch {
    // 静默忽略
  }
}

function playPianoTone(c, freq, startTime, duration = 0.28, peakGain = 0.2) {
  const dest = getDestination(c);
  const oscSine = c.createOscillator();
  const oscTri = c.createOscillator();
  const triMix = c.createGain();
  const gain = c.createGain();

  oscSine.type = 'sine';
  oscSine.frequency.setValueAtTime(freq, startTime);

  oscTri.type = 'triangle';
  oscTri.frequency.setValueAtTime(freq, startTime);
  triMix.gain.value = 0.42;

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
  gain.gain.exponentialRampToValueAtTime(peakGain * 0.42, startTime + duration * 0.35);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscSine.connect(gain);
  oscTri.connect(triMix);
  triMix.connect(gain);
  gain.connect(dest);

  oscSine.start(startTime);
  oscTri.start(startTime);
  oscSine.stop(startTime + duration + 0.02);
  oscTri.stop(startTime + duration + 0.02);
}

function speakViaSynthesis(
  text,
  { lang = 'en-US', rate = 0.88, pitch = 1.05, volume = 1, onEnd, timeoutMs, queue = false, forceDelayAfterCancel = false } = {},
) {
  const finishOnce = (() => {
    let done = false;
    return (ok) => {
      if (done) return;
      done = true;
      if (typeof onEnd === 'function') {
        try {
          onEnd(ok);
        } catch {
          // 忽略回调异常
        }
      }
    };
  })();

  const cleanText = String(text || '').trim();
  if (!cleanText || !hasWindow || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
    finishOnce(false);
    return Promise.resolve(false);
  }

  return new Promise((resolve) => {
    let settled = false;
    let timer = null;

    const done = (ok) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      finishOnce(ok);
      resolve(ok);
    };

    try {
      const synth = window.speechSynthesis;
      const hadPending = Boolean(synth.speaking || synth.pending);
      if (!queue && hadPending) {
        try {
          synth.cancel();
        } catch {
          // 忽略 cancel 异常
        }
      }

      const utter = new SpeechSynthesisUtterance(cleanText);
      utter.lang = lang;
      utter.rate = rate;
      utter.pitch = pitch;
      utter.volume = Math.max(0, Math.min(1, volume));

      try {
        const voices = synth.getVoices ? synth.getVoices() : [];
        if (voices && voices.length > 0) {
          const prefix = lang.toLowerCase().slice(0, 2);
          const exact = voices.find((v) => v.lang && v.lang.toLowerCase() === lang.toLowerCase());
          const fuzzy = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(prefix));
          if (exact || fuzzy) utter.voice = exact || fuzzy;
        }
      } catch {
        // 忽略语音列表获取异常
      }

      const maxWait = timeoutMs || Math.max(1800, Math.min(6500, cleanText.length * 150 + 1200));
      timer = setTimeout(() => done(false), maxWait);

      utter.onend = () => done(true);
      utter.onerror = () => done(false);

      const needDelay = (!queue && hadPending) || forceDelayAfterCancel;
      if (needDelay) {
        setTimeout(() => {
          if (!settled) {
            try {
              synth.speak(utter);
            } catch {
              done(false);
            }
          }
        }, 45);
      } else {
        synth.speak(utter);
      }
    } catch {
      done(false);
    }
  });
}

function scheduleMarimbaNote(c, freq, time, duration, volume, wave = 'sine') {
  if (!freq || !bgmGain) return;
  const osc = c.createOscillator();
  const noteGain = c.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(freq, time);

  noteGain.gain.setValueAtTime(0.0001, time);
  noteGain.gain.linearRampToValueAtTime(volume, time + 0.01);
  noteGain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  osc.connect(noteGain);
  noteGain.connect(bgmGain);
  osc.start(time);
  osc.stop(time + duration + 0.02);
}

function tickBgmScheduler() {
  if (!bgmOn || muted || !ctx || ctx.state !== 'running') return;
  const pattern = BGM_PATTERNS[bgmPhase] || BGM_PATTERNS.day;
  const stepDur = pattern.stepDur;
  const lookAhead = 0.25;

  while (bgmNextTime < ctx.currentTime + lookAhead) {
    const idx = bgmStep % pattern.melody.length;
    const mel = pattern.melody[idx];
    const bass = pattern.bass[idx];
    if (mel > 0) {
      scheduleMarimbaNote(ctx, mel, bgmNextTime, stepDur * 0.85, pattern.melodyGain, pattern.wave);
    }
    if (bass > 0) {
      scheduleMarimbaNote(ctx, bass, bgmNextTime, stepDur * 1.25, pattern.bassGain, 'sine');
    }
    bgmNextTime += stepDur;
    bgmStep = (bgmStep + 1) % pattern.melody.length;
  }
}

async function startBgmLoop() {
  if (!bgmOn || muted) return;
  const c = await resumeContext();
  if (!c || !bgmOn || muted) return;

  if (!bgmGain) {
    bgmGain = c.createGain();
    bgmGain.gain.value = 1;
    bgmGain.connect(getDestination(c));
  }
  if (bgmTimer) return;

  bgmStep = 0;
  bgmNextTime = c.currentTime + 0.05;
  tickBgmScheduler();
  bgmTimer = setInterval(tickBgmScheduler, 85);
}

function stopBgmLoop() {
  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
}

const audio = {
  /** 首次用户手势时解锁 AudioContext 并预加载 12 个 Kenney CC0 音效 */
  async unlock() {
    try {
      const c = await resumeContext();
      if (c && c.state === 'running') {
        try {
          const silentBuf = c.createBuffer(1, 1, 22050);
          const src = c.createBufferSource();
          src.buffer = silentBuf;
          src.connect(c.destination);
          src.start(0);
        } catch {
          // 忽略静音解锁异常
        }
      }
      if (!sfxPreloadPromise) {
        sfxPreloadPromise = Promise.allSettled(
          Array.from(SFX_WHITELIST).map((name) => loadSfxBuffer(name)),
        );
      }
      await sfxPreloadPromise;
      if (bgmOn && !muted) {
        startBgmLoop();
      }
    } catch {
      // 无音频环境绝不抛错
    }
  },

  /** 播放白名单内的 Kenney CC0 .ogg 音效（失败自动降级） */
  playSfx(name, opts = {}) {
    if (muted) return;
    const clean = String(name || '').replace(/\.ogg$/i, '').trim();
    if (!SFX_WHITELIST.has(clean)) return;
    lastSfx = clean;

    const volume = typeof opts.volume === 'number' ? opts.volume : 0.7;
    const rate =
      typeof opts.rate === 'number'
        ? opts.rate
        : typeof opts.playbackRate === 'number'
          ? opts.playbackRate
          : 1;

    const buf = sfxBuffers.get(clean);
    const c = ensureContext();
    if (buf && c && c.state === 'running') {
      try {
        const src = c.createBufferSource();
        const gain = c.createGain();
        src.buffer = buf;
        src.playbackRate.value = Math.max(0.5, Math.min(2, rate));
        gain.gain.value = Math.max(0, Math.min(1.5, volume));
        src.connect(gain);
        gain.connect(getDestination(c));
        src.start(0);
        return;
      } catch {
        // 降级到 HTMLAudio
      }
    }

    if (c && !buf && !fetchDecodeBlocked) {
      loadSfxBuffer(clean);
    }

    if (!playHtmlAudioSfx(clean, volume, rate)) {
      playSynthSfxFallback(clean);
    }
  },

  /** 连击升调音阶：C5 -> D5 -> E5 -> F5 -> SunnyChord(C5-E5-G5-C6) */
  playComboTone(combo = 1) {
    if (muted) return;
    lastSfx = `combo:${combo}`;
    const c = ensureContext();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    try {
      const now = c.currentTime;
      const n = Number(combo) || 1;
      if (n >= 5) {
        SUNNY_CHORD.forEach((freq, i) => {
          playPianoTone(c, freq, now + i * 0.032, 0.38, 0.16);
        });
      } else {
        const idx = Math.max(0, Math.min(3, n - 1));
        playPianoTone(c, COMBO_FREQS[idx], now, 0.28, 0.22);
      }
    } catch {
      // 静默忽略
    }
  },

  /** 兼容别名 */
  playComboNote(combo = 1) {
    return this.playComboTone(combo);
  },

  /** 动作塔防专用 Web Audio 合成音效 */
  playActionSfx(type) {
    if (muted) return;
    const kind = String(type || '').trim();
    if (!kind) return;
    lastSfx = `action:${kind}`;

    const c = ensureContext();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().catch(() => {});
    }

    try {
      const now = c.currentTime;
      const dest = getDestination(c);

      if (kind === 'chop') {
        // 木头脆响 + 树叶沙沙
        const osc = c.createOscillator();
        const woodGain = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.065);
        woodGain.gain.setValueAtTime(0.001, now);
        woodGain.gain.linearRampToValueAtTime(0.24, now + 0.006);
        woodGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
        osc.connect(woodGain);
        woodGain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.085);

        const noise = c.createBufferSource();
        noise.buffer = ensureNoiseBuffer(c);
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(2600, now + 0.015);
        bp.Q.value = 1.4;
        const rustleGain = c.createGain();
        rustleGain.gain.setValueAtTime(0.001, now + 0.015);
        rustleGain.gain.linearRampToValueAtTime(0.09, now + 0.03);
        rustleGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        noise.connect(bp);
        bp.connect(rustleGain);
        rustleGain.connect(dest);
        noise.start(now + 0.015);
        noise.stop(now + 0.15);
        return;
      }

      if (kind === 'shoot') {
        // Q 弹气泡水枪音
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(760, now + 0.095);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.2, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.105);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.115);
        return;
      }

      if (kind === 'dash') {
        // 风声咻
        const noise = c.createBufferSource();
        noise.buffer = ensureNoiseBuffer(c);
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = 2.0;
        bp.frequency.setValueAtTime(380, now);
        bp.frequency.exponentialRampToValueAtTime(1480, now + 0.07);
        bp.frequency.exponentialRampToValueAtTime(420, now + 0.19);
        const gain = c.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.18, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
        noise.connect(bp);
        bp.connect(gain);
        gain.connect(dest);
        noise.start(now);
        noise.stop(now + 0.21);
        return;
      }

      if (kind === 'ult') {
        // 彩虹竖琴滑音
        const harpFreqs = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98];
        harpFreqs.forEach((freq, idx) => {
          const t0 = now + idx * 0.032;
          playPianoTone(c, freq, t0, 0.34, 0.14);
        });
        return;
      }

      if (kind === 'build') {
        // 木锤敲定音
        const thud = c.createOscillator();
        const thudGain = c.createGain();
        thud.type = 'triangle';
        thud.frequency.setValueAtTime(210, now);
        thud.frequency.exponentialRampToValueAtTime(88, now + 0.11);
        thudGain.gain.setValueAtTime(0.0001, now);
        thudGain.gain.linearRampToValueAtTime(0.26, now + 0.008);
        thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
        thud.connect(thudGain);
        thudGain.connect(dest);
        thud.start(now);
        thud.stop(now + 0.13);

        const tap = c.createOscillator();
        const tapGain = c.createGain();
        tap.type = 'sine';
        tap.frequency.setValueAtTime(640, now + 0.025);
        tap.frequency.exponentialRampToValueAtTime(420, now + 0.09);
        tapGain.gain.setValueAtTime(0.0001, now + 0.025);
        tapGain.gain.linearRampToValueAtTime(0.14, now + 0.032);
        tapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
        tap.connect(tapGain);
        tapGain.connect(dest);
        tap.start(now + 0.025);
        tap.stop(now + 0.11);
        return;
      }

      if (kind === 'upgrade') {
        // 明亮上升三和弦
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          playPianoTone(c, freq, now + idx * 0.045, 0.28, 0.16);
        });
        return;
      }

      if (kind === 'frost') {
        // 晶莹冰铃叮
        [1567.98, 2349.32, 3135.96].forEach((freq, idx) => {
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          const peak = idx === 0 ? 0.14 : idx === 1 ? 0.08 : 0.04;
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(peak, now + 0.006);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26 - idx * 0.04);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(now);
          osc.stop(now + 0.28);
        });
        return;
      }

      if (kind === 'pickup') {
        // 硬币磁吸双音叮铃
        [987.77, 1318.51].forEach((freq, idx) => {
          const t0 = now + idx * 0.055;
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t0);
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.linearRampToValueAtTime(0.16, t0 + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(t0);
          osc.stop(t0 + 0.17);
        });
        return;
      }

      if (kind === 'night_horn') {
        // 柔和温馨集结号
        const filter = c.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(920, now);
        filter.connect(dest);

        [261.63, 392.0].forEach((freq, idx) => {
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = idx === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(freq * 0.96, now);
          osc.frequency.linearRampToValueAtTime(freq, now + 0.08);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(idx === 0 ? 0.16 : 0.11, now + 0.1);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
          osc.connect(gain);
          gain.connect(filter);
          osc.start(now);
          osc.stop(now + 0.57);
        });
        return;
      }

      if (kind === 'day_chime') {
        // 清亮晨钟
        [783.99, 987.77, 1174.66].forEach((freq, idx) => {
          playPianoTone(c, freq, now + idx * 0.07, 0.42, 0.15);
        });
        return;
      }

      if (kind === 'boss_roar') {
        // 滑稽低沉大鼓咚，不刺耳
        const osc = c.createOscillator();
        const filter = c.createBiquadFilter();
        const gain = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(52, now + 0.24);
        osc.frequency.linearRampToValueAtTime(68, now + 0.32);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(360, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.28, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.38);
        return;
      }

      if (kind === 'perk') {
        // 技能三选一升级晶莹琶音
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          playPianoTone(c, freq, now + idx * 0.045, 0.35, 0.16);
        });
        return;
      }

      if (kind === 'crate') {
        // 击破单词金宝箱脆响 + 惊喜双音
        playPianoTone(c, 880, now, 0.2, 0.18);
        playPianoTone(c, 1318.51, now + 0.06, 0.32, 0.18);
        return;
      }

      if (kind === 'sell') {
        // 拆除退还资源叮铃
        playPianoTone(c, 659.25, now, 0.18, 0.15);
        playPianoTone(c, 523.25, now + 0.06, 0.22, 0.15);
        return;
      }

      if (kind === 'lightning') {
        // 脆电弧滋啦
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(980, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.09);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.1);
        return;
      }

      if (kind === 'boomerang') {
        // 回旋镖呼呼风声
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.linearRampToValueAtTime(420, now + 0.07);
        osc.frequency.linearRampToValueAtTime(210, now + 0.15);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.15, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.17);
        return;
      }

      if (kind === 'windmill') {
        // 阳光风车轻快产金叮
        playPianoTone(c, 783.99, now, 0.18, 0.12);
        playPianoTone(c, 1046.5, now + 0.05, 0.24, 0.12);
        return;
      }

      if (kind === 'reload') {
        // 清脆咔哒装弹音
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(920, now + 0.05);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.16, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.09);
        return;
      }

      if (kind === 'unit_unlock') {
        // 新单元活水扩容凯旋四音阶
        [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((freq, idx) => {
          playPianoTone(c, freq, now + idx * 0.055, 0.36, 0.16);
        });
        return;
      }

      if (kind === 'shield_break') {
        // 玻璃/词盾碎裂脆响
        [1174.66, 880, 1480].forEach((freq, idx) => {
          playPianoTone(c, freq, now + idx * 0.025, 0.16, 0.14);
        });
        return;
      }

      if (kind === 'sapper_boom') {
        // 温和低频爆破闷响（不刺耳）
        const osc = c.createOscillator();
        const filter = c.createBiquadFilter();
        const gain = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.22);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(340, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.24, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.26);
      }
    } catch {
      // 静默忽略
    }
  },

  /**
   * 播放英语单词发音（绝对优先，单声道互斥）
   * - 立即停掉任何正在播报的提示语音与残余合成语音
   * - 仅在调用方显式触发时发声，绝不开局自动播报
   */
  speakWord(wordOrText, opts = {}) {
    const text = String(wordOrText || '').trim();
    const onEnd = typeof opts.onEnd === 'function' ? opts.onEnd : null;

    if (!text || (muted && !opts.ignoreMute)) {
      if (onEnd) {
        try {
          onEnd(false);
        } catch {}
      }
      return Promise.resolve(false);
    }

    // 英语朗读绝对优先：停掉提示音与正在排队的语音
    if (currentVoiceAudio) {
      try {
        currentVoiceAudio.pause();
      } catch {}
      currentVoiceAudio = null;
    }
    if (currentWordAudio) {
      try {
        currentWordAudio.pause();
      } catch {}
      currentWordAudio = null;
    }

    let cancelledActiveSynth = false;
    if (hasWindow && window.speechSynthesis) {
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending) {
        cancelledActiveSynth = true;
        try {
          synth.cancel();
        } catch {}
      }
    }

    speakCount += 1;
    lastSpokenWord = text;

    const mapKey = text.toLowerCase();
    const mappedFile = WORD_AUDIO_MAP[mapKey];

    const synthFallback = () => {
      lastAudioSrc = 'speechSynthesis:en-US';
      return speakViaSynthesis(text, {
        lang: opts.lang || 'en-US',
        rate: opts.rate || 0.88,
        pitch: opts.pitch ?? 1.05,
        volume: opts.volume ?? 1,
        onEnd: (ok) => {
          if (onEnd) {
            try {
              onEnd(ok);
            } catch {}
          }
        },
        timeoutMs: opts.timeoutMs,
        queue: opts.queue,
        forceDelayAfterCancel: cancelledActiveSynth,
      });
    };

    if (mappedFile && hasWindow && typeof Audio !== 'undefined') {
      const src = /^(?:assets\/|\.\/|\/|https?:)/i.test(mappedFile)
        ? mappedFile
        : 'assets/audio/' + mappedFile;
      lastAudioSrc = src;

      return new Promise((resolve) => {
        let settled = false;
        let timer = null;
        const finish = (ok) => {
          if (settled) return;
          settled = true;
          if (timer) clearTimeout(timer);
          if (onEnd) {
            try {
              onEnd(ok);
            } catch {}
          }
          resolve(ok);
        };

        try {
          const el = new Audio(src);
          el.volume = Math.max(0, Math.min(1, opts.volume ?? 1));
          currentWordAudio = el;
          timer = setTimeout(() => finish(false), opts.timeoutMs || 5000);
          el.onended = () => finish(true);
          el.onerror = () => {
            if (settled) return;
            settled = true;
            if (timer) clearTimeout(timer);
            synthFallback().then(resolve);
          };
          const p = el.play();
          if (p && typeof p.catch === 'function') {
            p.catch(() => {
              if (!settled && el.onerror) el.onerror();
            });
          }
        } catch {
          if (settled) return;
          settled = true;
          if (timer) clearTimeout(timer);
          synthFallback().then(resolve);
        }
      });
    }

    return synthFallback();
  },

  /** 可选中文短语音（若英文正在播放则直接让路；1.2s 防重叠冷却） */
  playVoice(key, fallbackText = '') {
    if (muted) return Promise.resolve(false);
    if (currentWordAudio && !currentWordAudio.paused && !currentWordAudio.ended) {
      return Promise.resolve(false);
    }
    const cleanKey = String(key || '').replace(/^voice_/i, '').replace(/\.mp3$/i, '').trim();
    if (!cleanKey) return Promise.resolve(false);

    const nowMs = Date.now();
    if (nowMs - lastVoiceAt < 1200) {
      return Promise.resolve(false);
    }
    lastVoiceAt = nowMs;

    const fbText = String(fallbackText || '').trim();
    const src = `assets/audio/voice_${cleanKey}.mp3`;

    if (!hasWindow || typeof Audio === 'undefined') {
      return fbText ? speakViaSynthesis(fbText, { lang: 'zh-CN', rate: 0.96, pitch: 1.08 }) : Promise.resolve(false);
    }

    return new Promise((resolve) => {
      let settled = false;
      let timer = null;

      const finish = (ok) => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        resolve(ok);
      };

      const fallback = () => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        if (fbText) {
          speakViaSynthesis(fbText, { lang: 'zh-CN', rate: 0.96, pitch: 1.08 }).then(resolve);
        } else {
          resolve(false);
        }
      };

      try {
        if (currentVoiceAudio) {
          currentVoiceAudio.pause();
          currentVoiceAudio = null;
        }
        const el = new Audio(src);
        currentVoiceAudio = el;
        timer = setTimeout(() => finish(false), 6000);
        el.onended = () => finish(true);
        el.onerror = fallback;
        const p = el.play();
        if (p && typeof p.catch === 'function') {
          p.catch(fallback);
        }
      } catch {
        fallback();
      }
    });
  },

  setBgmEnabled(on) {
    bgmOn = Boolean(on);
    if (bgmOn && !muted) {
      startBgmLoop();
    } else {
      stopBgmLoop();
    }
    return bgmOn;
  },

  setBgmPhase(phase = 'day') {
    const next = phase === 'night' || phase === 'boss' ? phase : 'day';
    if (bgmPhase !== next) {
      bgmPhase = next;
      const pattern = BGM_PATTERNS[bgmPhase];
      bgmStep = bgmStep % pattern.melody.length;
    }
    return bgmPhase;
  },

  setMuted(m) {
    muted = Boolean(m);
    if (masterGain && ctx) {
      try {
        masterGain.gain.setValueAtTime(muted ? 0 : 1, ctx.currentTime);
      } catch {
        // 忽略
      }
    }
    if (muted) {
      stopBgmLoop();
      if (currentVoiceAudio) {
        try {
          currentVoiceAudio.pause();
        } catch {}
      }
      if (currentWordAudio) {
        try {
          currentWordAudio.pause();
        } catch {}
      }
      if (hasWindow && window.speechSynthesis) {
        const synth = window.speechSynthesis;
        if (synth.speaking || synth.pending) {
          try {
            synth.cancel();
          } catch {}
        }
      }
    } else if (bgmOn) {
      startBgmLoop();
    }
    return muted;
  },

  toggleMute() {
    return this.setMuted(!muted);
  },

  isMuted() {
    return muted;
  },

  toggleBgm() {
    return this.setBgmEnabled(!bgmOn);
  },

  isBgmOn() {
    return bgmOn;
  },

  getDebugState() {
    return {
      muted,
      bgmOn,
      bgmPhase,
      speakCount,
      lastSpokenWord,
      lastAudioSrc,
      lastSfx,
      sfxLoaded: sfxBuffers.size,
    };
  },
};

  return { WORD_AUDIO_MAP, audio };
  })();

  // ==================== js/input.js ====================
  const __input = (function () {
// 《小鱼岛守卫战 · Word Knight》双端输入层（纯 ESM，零依赖）
// 支持：键盘 WASD/方向键 + J/Space/K/Shift/E/Q/X/R/1-4 + 左半屏浮动虚拟摇杆 + 右侧触控按钮 + Playwright 虚拟注入

const JOYSTICK_MAX_RADIUS = 54;
const JOYSTICK_DEADZONE = 8;
const LEFT_HALF_RATIO = 0.55;

function isTextInputActive() {
  if (typeof document === 'undefined') return false;
  const el = document.activeElement;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

function createInputManager(canvasEl, controlButtons = {}) {
  if (canvasEl && canvasEl.style) {
    canvasEl.style.touchAction = 'none';
  }

  // 键盘按下集合（支持 code 与小写 key 兼容）
  const keysDown = new Set();

  // 触控按钮状态（支持多点按住互不干扰）
  const buttonActivePointers = {
    fire: new Set(),
    roll: new Set(),
    build: new Set(),
    speak: new Set(),
  };

  // 边沿触发标记
  const edges = {
    rollPressed: false,
    buildPressed: false,
    speakPressed: false,
    altUpgradePressed: false,
    demolishPressed: false,
    quickBuildSlot: 0,
  };

  // 虚拟测试输入状态
  const virtualState = {
    moveX: 0,
    moveY: 0,
    firing: false,
  };

  // 左半屏浮动虚拟摇杆状态
  const joystick = {
    active: false,
    pointerId: null,
    ox: 0,
    oy: 0,
    kx: 0,
    ky: 0,
    vx: 0,
    vy: 0,
    radius: JOYSTICK_MAX_RADIUS,
  };

  const cleanupCallbacks = [];
  let controlCleanupCallbacks = [];

  function resetJoystick() {
    joystick.active = false;
    joystick.pointerId = null;
    joystick.vx = 0;
    joystick.vy = 0;
    joystick.kx = joystick.ox;
    joystick.ky = joystick.oy;
  }

  function updateJoystickFromClient(clientX, clientY) {
    if (!canvasEl) return;
    const rect = canvasEl.getBoundingClientRect();
    const dx = clientX - rect.left - joystick.ox;
    const dy = clientY - rect.top - joystick.oy;
    const dist = Math.hypot(dx, dy);

    if (dist > JOYSTICK_MAX_RADIUS) {
      const scale = JOYSTICK_MAX_RADIUS / dist;
      joystick.kx = joystick.ox + dx * scale;
      joystick.ky = joystick.oy + dy * scale;
    } else {
      joystick.kx = joystick.ox + dx;
      joystick.ky = joystick.oy + dy;
    }

    if (dist <= JOYSTICK_DEADZONE) {
      joystick.vx = 0;
      joystick.vy = 0;
    } else {
      const mag = Math.min(1, (dist - JOYSTICK_DEADZONE) / (JOYSTICK_MAX_RADIUS - JOYSTICK_DEADZONE));
      joystick.vx = (dx / dist) * mag;
      joystick.vy = (dy / dist) * mag;
    }
  }

  function onCanvasPointerDown(e) {
    if (!canvasEl) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (joystick.active) return;

    const rect = canvasEl.getBoundingClientRect();
    if (rect.width <= 0) return;

    // 左半屏区域触发浮动虚拟摇杆
    if (e.clientX <= rect.left + rect.width * LEFT_HALF_RATIO) {
      joystick.active = true;
      joystick.pointerId = e.pointerId;
      joystick.ox = e.clientX - rect.left;
      joystick.oy = e.clientY - rect.top;
      joystick.kx = joystick.ox;
      joystick.ky = joystick.oy;
      joystick.vx = 0;
      joystick.vy = 0;

      try {
        canvasEl.setPointerCapture?.(e.pointerId);
      } catch {
        // 合成事件可能不支持 pointer capture，静默忽略
      }
      e.preventDefault();
    }
  }

  function onWindowPointerMove(e) {
    if (!joystick.active || e.pointerId !== joystick.pointerId) return;
    updateJoystickFromClient(e.clientX, e.clientY);
  }

  function onWindowPointerEnd(e) {
    if (joystick.active && e.pointerId === joystick.pointerId) {
      resetJoystick();
    }
    // 清理可能滑出按钮后松开的触控指针
    for (const set of Object.values(buttonActivePointers)) {
      set.delete(e.pointerId);
    }
  }

  function onKeyDown(e) {
    if (isTextInputActive()) return;

    const code = e.code || '';
    const key = (e.key || '').toLowerCase();

    if (
      code === 'Space' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
      e.preventDefault();
    }

    const firstPress = !e.repeat && !keysDown.has(code);
    keysDown.add(code);
    if (key) keysDown.add(`key:${key}`);

    if (!firstPress) return;

    if (code === 'KeyK' || code === 'ShiftLeft' || code === 'ShiftRight' || key === 'k') {
      edges.rollPressed = true;
    } else if (code === 'KeyE' || key === 'e') {
      edges.buildPressed = true;
    } else if (code === 'KeyQ' || key === 'q') {
      edges.altUpgradePressed = true;
    } else if (code === 'KeyX' || key === 'x') {
      edges.demolishPressed = true;
    } else if (code === 'KeyR' || key === 'r') {
      edges.speakPressed = true;
    } else if (code === 'Digit1' || code === 'Numpad1' || key === '1') {
      edges.quickBuildSlot = 1;
    } else if (code === 'Digit2' || code === 'Numpad2' || key === '2') {
      edges.quickBuildSlot = 2;
    } else if (code === 'Digit3' || code === 'Numpad3' || key === '3') {
      edges.quickBuildSlot = 3;
    } else if (code === 'Digit4' || code === 'Numpad4' || key === '4') {
      edges.quickBuildSlot = 4;
    }
  }

  function onKeyUp(e) {
    const code = e.code || '';
    const key = (e.key || '').toLowerCase();
    keysDown.delete(code);
    if (key) keysDown.delete(`key:${key}`);
  }

  function clearAllInputs() {
    keysDown.clear();
    resetJoystick();
    for (const set of Object.values(buttonActivePointers)) {
      set.clear();
    }
  }

  function onVisibilityChange() {
    if (typeof document !== 'undefined' && document.hidden) clearAllInputs();
  }

  if (canvasEl && typeof canvasEl.addEventListener === 'function') {
    canvasEl.addEventListener('pointerdown', onCanvasPointerDown, { passive: false });
    cleanupCallbacks.push(() => canvasEl.removeEventListener('pointerdown', onCanvasPointerDown));
  }

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    window.addEventListener('pointerup', onWindowPointerEnd, { passive: true });
    window.addEventListener('pointercancel', onWindowPointerEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp, { passive: true });
    window.addEventListener('blur', clearAllInputs);

    cleanupCallbacks.push(() => {
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', onWindowPointerEnd);
      window.removeEventListener('pointercancel', onWindowPointerEnd);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearAllInputs);
    });
  }

  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('visibilitychange', onVisibilityChange);
    cleanupCallbacks.push(() => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    });
  }

  function bindHoldButton(el, actionKey) {
    if (!el || typeof el.addEventListener !== 'function') return;
    if (el.style) el.style.touchAction = 'none';

    const onDown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      buttonActivePointers[actionKey].add(e.pointerId);
      el.classList?.add('is-pressed');
      try {
        el.setPointerCapture?.(e.pointerId);
      } catch {
        // 忽略合成事件异常
      }
    };
    const onUp = (e) => {
      e.stopPropagation();
      buttonActivePointers[actionKey].delete(e.pointerId);
      if (buttonActivePointers[actionKey].size === 0) {
        el.classList?.remove('is-pressed');
      }
    };

    el.addEventListener('pointerdown', onDown, { passive: false });
    el.addEventListener('pointerup', onUp, { passive: true });
    el.addEventListener('pointercancel', onUp, { passive: true });

    controlCleanupCallbacks.push(() => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
    });
  }

  function bindEdgeButton(el, onTrigger) {
    if (!el || typeof el.addEventListener !== 'function') return;
    if (el.style) el.style.touchAction = 'none';

    const onDown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      el.classList?.add('is-pressed');
      onTrigger();
    };
    const onUp = (e) => {
      e.stopPropagation();
      el.classList?.remove('is-pressed');
    };

    el.addEventListener('pointerdown', onDown, { passive: false });
    el.addEventListener('pointerup', onUp, { passive: true });
    el.addEventListener('pointercancel', onUp, { passive: true });

    controlCleanupCallbacks.push(() => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
    });
  }

  function bindControls(map = {}) {
    controlCleanupCallbacks.forEach((fn) => fn());
    controlCleanupCallbacks = [];
    for (const set of Object.values(buttonActivePointers)) {
      set.clear();
    }

    const fireEl = map.fire || map.attack;
    const rollEl = map.roll || map.ult;
    const buildEl = map.build;
    const speakEl = map.speak;

    if (fireEl) bindHoldButton(fireEl, 'fire');
    if (rollEl) bindEdgeButton(rollEl, () => { edges.rollPressed = true; });
    if (buildEl) bindEdgeButton(buildEl, () => { edges.buildPressed = true; });
    if (speakEl) bindEdgeButton(speakEl, () => { edges.speakPressed = true; });
    if (map.altUpgrade) bindEdgeButton(map.altUpgrade, () => { edges.altUpgradePressed = true; });
    if (map.demolish) bindEdgeButton(map.demolish, () => { edges.demolishPressed = true; });
    if (map.slot1) bindEdgeButton(map.slot1, () => { edges.quickBuildSlot = 1; });
    if (map.slot2) bindEdgeButton(map.slot2, () => { edges.quickBuildSlot = 2; });
    if (map.slot3) bindEdgeButton(map.slot3, () => { edges.quickBuildSlot = 3; });
    if (map.slot4) bindEdgeButton(map.slot4, () => { edges.quickBuildSlot = 4; });
  }

  bindControls(controlButtons);

  function isDown(code, keyChar) {
    return keysDown.has(code) || (keyChar ? keysDown.has(`key:${keyChar}`) : false);
  }

  function setVirtualState(patch) {
    if (patch === null) {
      virtualState.moveX = 0;
      virtualState.moveY = 0;
      virtualState.firing = false;
      return;
    }
    if (!patch || typeof patch !== 'object') return;
    if (typeof patch.moveX === 'number' && Number.isFinite(patch.moveX)) {
      virtualState.moveX = Math.max(-1, Math.min(1, patch.moveX));
    }
    if (typeof patch.moveY === 'number' && Number.isFinite(patch.moveY)) {
      virtualState.moveY = Math.max(-1, Math.min(1, patch.moveY));
    }
    if (typeof patch.firing === 'boolean') {
      virtualState.firing = patch.firing;
    }
    if (patch.rollPressed) edges.rollPressed = true;
    if (patch.buildPressed) edges.buildPressed = true;
    if (patch.speakPressed) edges.speakPressed = true;
    if (patch.altUpgradePressed) edges.altUpgradePressed = true;
    if (patch.demolishPressed) edges.demolishPressed = true;
    if (
      patch.quickBuildSlot === 1 ||
      patch.quickBuildSlot === 2 ||
      patch.quickBuildSlot === 3 ||
      patch.quickBuildSlot === 4
    ) {
      edges.quickBuildSlot = patch.quickBuildSlot;
    }
  }

  function getSnapshot(consumeEdges = true) {
    let kbX = 0;
    let kbY = 0;
    if (isDown('KeyA', 'a') || keysDown.has('ArrowLeft')) kbX -= 1;
    if (isDown('KeyD', 'd') || keysDown.has('ArrowRight')) kbX += 1;
    if (isDown('KeyW', 'w') || keysDown.has('ArrowUp')) kbY -= 1;
    if (isDown('KeyS', 's') || keysDown.has('ArrowDown')) kbY += 1;

    if (kbX !== 0 && kbY !== 0) {
      const inv = 1 / Math.SQRT2;
      kbX *= inv;
      kbY *= inv;
    }

    let moveX = kbX + joystick.vx + virtualState.moveX;
    let moveY = kbY + joystick.vy + virtualState.moveY;
    const len = Math.hypot(moveX, moveY);
    if (len > 1) {
      moveX /= len;
      moveY /= len;
    }

    const kbFiring = isDown('KeyJ', 'j') || keysDown.has('Space');
    const firing = kbFiring || buttonActivePointers.fire.size > 0 || virtualState.firing;

    const snapshot = {
      moveX,
      moveY,
      firing,
      rollPressed: edges.rollPressed,
      buildPressed: edges.buildPressed,
      speakPressed: edges.speakPressed,
      altUpgradePressed: edges.altUpgradePressed,
      demolishPressed: edges.demolishPressed,
      quickBuildSlot: edges.quickBuildSlot,
    };

    if (consumeEdges) {
      edges.rollPressed = false;
      edges.buildPressed = false;
      edges.speakPressed = false;
      edges.altUpgradePressed = false;
      edges.demolishPressed = false;
      edges.quickBuildSlot = 0;
    }

    return snapshot;
  }

  function getJoystickVisual() {
    return {
      active: joystick.active,
      ox: joystick.ox,
      oy: joystick.oy,
      kx: joystick.kx,
      ky: joystick.ky,
      radius: joystick.radius,
    };
  }

  function destroy() {
    clearAllInputs();
    controlCleanupCallbacks.forEach((fn) => fn());
    controlCleanupCallbacks = [];
    cleanupCallbacks.forEach((fn) => fn());
    cleanupCallbacks.length = 0;
  }

  return {
    bindControls,
    setVirtualState,
    getSnapshot,
    getJoystickVisual,
    destroy,
  };
}

  return { createInputManager };
  })();

  // ==================== js/engine.js ====================
  const __engine = (function () {
  const { WORLD_CONFIG, DIFFICULTIES, HERO_WEAPONS, PERK_POOL, BUILDINGS, BUILD_PADS, ENEMY_ARCHETYPES } = __catalog;
// 《小鱼岛守卫战 · Word Knight》v3.0 俯视角动作塔防引擎（纯 ESM）
// 涵盖：
// - 60 FPS 极速渲染管线：2400×1600 离屏地形烘焙 + 128×128 预烘焙暖金光晕 + 零滤镜叠加 + 智能 DPR 封顶 + 视口外裁剪
// - 4 把武器真图精灵 + 独立弹道特效 + 弹药匣换弹与找词秒满弹正反馈
// - 防御塔词能条 + 词盾护法/拆塔爆破球反挂机敌怪 + 20 张肉鸽词条 + 活水词库单元扩容


const FALLBACK_WORDS = [
  { id: 'fb-ruler', en: 'ruler', zh: '尺子', tricky: 'u', unitId: 'g3s1-u1' },
  { id: 'fb-pencil', en: 'pencil', zh: '铅笔', tricky: 'ci', unitId: 'g3s1-u1' },
  { id: 'fb-eraser', en: 'eraser', zh: '橡皮', tricky: 'ra', unitId: 'g3s1-u1' },
  { id: 'fb-crayon', en: 'crayon', zh: '蜡笔', tricky: 'ay', unitId: 'g3s1-u1' },
  { id: 'fb-apple', en: 'apple', zh: '苹果', tricky: 'pp', unitId: 'g3s2-u5' },
  { id: 'fb-banana', en: 'banana', zh: '香蕉', tricky: 'na', unitId: 'g3s2-u5' },
  { id: 'fb-tiger', en: 'tiger', zh: '老虎', tricky: 'i', unitId: 'g3s1-u4' },
  { id: 'fb-rabbit', en: 'rabbit', zh: '兔子', tricky: 'bb', unitId: 'g3s1-u4' },
  { id: 'fb-water', en: 'water', zh: '水', tricky: 'wa', unitId: 'g3s1-u5' },
  { id: 'fb-school', en: 'school', zh: '学校', tricky: 'ch', unitId: 'g3s1-u1' },
];

const INK_PALETTE = ['#38BDF8', '#F97316', '#84CC16', '#A78BFA', '#FB7185', '#FACC15'];
const WEAPON_MAP = new Map(HERO_WEAPONS.map((w) => [w.id, w]));
const PERK_MAP = new Map(PERK_POOL.map((p) => [p.id, p]));

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function dist2(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return dx * dx + dy * dy;
}

function isImgReady(img) {
  return Boolean(img && !img._failed && img.complete && img.naturalWidth > 0);
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function applySquash(ent, sx, sy, tilt = 0) {
  if (!ent) return;
  ent.squashX = sx;
  ent.squashY = sy;
  if (typeof tilt === 'number') ent.tilt = tilt;
}

function decaySquash(ent, dt) {
  if (!ent) return;
  const k = Math.min(1, dt * 14);
  ent.squashX = (ent.squashX ?? 1) + (1 - (ent.squashX ?? 1)) * k;
  ent.squashY = (ent.squashY ?? 1) + (1 - (ent.squashY ?? 1)) * k;
  ent.tilt = (ent.tilt ?? 0) + (0 - (ent.tilt ?? 0)) * Math.min(1, dt * 12);
}

function createGameEngine({ canvas, memory, audio, input, callbacks = {} }) {
  if (!canvas) {
    throw new Error('createGameEngine requires a canvas element');
  }
  const ctx = canvas.getContext('2d');

  // ---------- 0. 离屏画布工具（地形烘焙 & 128×128 暖金光晕） ----------
  function createOffscreenCanvas(w, h) {
    let c = null;
    if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
      c = document.createElement('canvas');
    } else if (canvas.ownerDocument && typeof canvas.ownerDocument.createElement === 'function') {
      c = canvas.ownerDocument.createElement('canvas');
    } else if (typeof OffscreenCanvas !== 'undefined') {
      c = new OffscreenCanvas(w, h);
    }
    if (!c) return null;
    c.width = w;
    c.height = h;
    return c;
  }

  let terrainCanvas = null;
  let terrainReady = false;
  let warmGlowCanvas = null;

  // ---------- 1. 资源预加载与容错 ----------
  const assets = {
    heroRun: [],
    heroAction: [],
    heroPortrait: null,
    weapons: [],
    slime: [],
    imp: [],
    boss: [],
    props: [],
    buildings: [],
    buildingsLv3: [],
    grassTile: null,
    grassPattern: null,
  };
  let totalAssetCount = 0;
  let loadedAssetCount = 0;

  function loadImage(src, onLoaded) {
    totalAssetCount += 1;
    if (typeof Image === 'undefined') {
      return { _failed: true, complete: false, naturalWidth: 0, src };
    }
    const img = new Image();
    img._failed = false;
    img.onload = () => {
      loadedAssetCount += 1;
      if (onLoaded) onLoaded(img);
    };
    img.onerror = () => {
      img._failed = true;
    };
    img.src = src;
    return img;
  }

  for (let i = 1; i <= 4; i++) {
    assets.heroRun.push(loadImage(`assets/sprites/hero/run-${i}.png`));
    assets.heroAction.push(loadImage(`assets/sprites/hero/action-${i}.png`));
    assets.weapons.push(loadImage(HERO_WEAPONS[i - 1]?.sprite || `assets/sprites/weapons/wpn-${i}.png`));
    assets.slime.push(loadImage(`assets/sprites/enemies/slime-${i}.png`));
    assets.imp.push(loadImage(`assets/sprites/enemies/imp-${i}.png`));
    assets.boss.push(loadImage(`assets/sprites/enemies/boss-${i}.png`));
    assets.props.push(loadImage(`assets/sprites/props/props-${i}.png`));
    assets.buildings.push(loadImage(`assets/sprites/buildings/bld-${i}.png`));
    assets.buildingsLv3.push(loadImage(`assets/sprites/buildings/bld-lv3-${i}.png`));
  }
  assets.heroPortrait = loadImage('assets/sprites/hero/portrait.png');
  assets.grassTile = loadImage('assets/bg/island-grass-tile.jpg', (img) => {
    try {
      assets.grassPattern = ctx?.createPattern?.(img, 'repeat') || null;
    } catch {
      assets.grassPattern = null;
    }
    bakeIslandTerrain();
  });

  // ---------- 2. 视口 Resize 与 1:1 相机 ----------
  let viewW = 0;
  let viewH = 0;
  let dpr = 1;
  let camZoom = 1;
  let camX = WORLD_CONFIG.baseX;
  let camY = WORLD_CONFIG.baseY;
  let shakeMag = 0;

  // 当前帧视口世界边界（用于视口外裁剪）
  let vpLeft = 0;
  let vpRight = WORLD_CONFIG.width;
  let vpTop = 0;
  let vpBottom = WORLD_CONFIG.height;

  function isInViewport(wx, wy, margin = 120) {
    return (
      wx >= vpLeft - margin &&
      wx <= vpRight + margin &&
      wy >= vpTop - margin &&
      wy <= vpBottom + margin
    );
  }

  function resize() {
    const host = canvas.parentElement || canvas;
    const cw = host.clientWidth || canvas.clientWidth;
    const ch = host.clientHeight || canvas.clientHeight;
    if (cw <= 0 || ch <= 0) return;

    const rawDpr = (typeof window !== 'undefined' ? window.devicePixelRatio : 1) || 1;
    // 大屏桌面封顶 1.25 防 4K 渲染爆炸，中小屏保留 <= 2
    dpr = cw * ch > 900000 ? Math.min(rawDpr, 1.25) : Math.min(rawDpr, 2);
    viewW = cw;
    viewH = ch;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);

    // 严格 1:1 等比缩放：桌面/iPad 原生 1:1，小屏竖屏适当缩小视野保证看清周围且零压扁
    const minDim = Math.min(viewW, viewH);
    camZoom = minDim >= 680 ? 1 : Math.max(0.58, minDim / 680);
  }

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(canvas.parentElement || canvas);
  }
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('resize', resize);
  }
  resize();

  // ---------- 3. 静态海岛地形装饰 + 离屏地形烘焙 + 暖金光晕烘焙 ----------
  const decorFlowers = [];
  const decorProps = [];
  (function initIslandDecor() {
    const margin = WORLD_CONFIG.coastMargin + 70;
    const w = WORLD_CONFIG.width;
    const h = WORLD_CONFIG.height;
    let seed = 1337;
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 95; i++) {
      const fx = margin + nextRand() * (w - margin * 2);
      const fy = margin + nextRand() * (h - margin * 2);
      if (dist2(fx, fy, WORLD_CONFIG.baseX, WORLD_CONFIG.baseY) < 180 * 180) continue;
      decorFlowers.push({
        x: fx,
        y: fy,
        kind: i % 3,
        color: i % 4 === 0 ? '#FFFFFF' : i % 4 === 1 ? '#FDE047' : i % 4 === 2 ? '#FB7185' : '#93C5FD',
        size: 4 + nextRand() * 4,
      });
    }

    for (let i = 0; i < 22; i++) {
      const angle = (i / 22) * Math.PI * 2 + 0.15;
      const rx = 740 + (i % 3) * 140;
      const ry = 520 + (i % 2) * 90;
      const px = clamp(WORLD_CONFIG.baseX + Math.cos(angle) * rx, margin + 20, w - margin - 20);
      const py = clamp(WORLD_CONFIG.baseY + Math.sin(angle) * ry, margin + 20, h - margin - 20);
      decorProps.push({
        x: px,
        y: py,
        spriteIdx: i % 2 === 0 ? 0 : 2,
        scale: 0.9 + (i % 3) * 0.12,
      });
    }
  })();

  function bakeIslandTerrain() {
    const w = WORLD_CONFIG.width;
    const h = WORLD_CONFIG.height;
    const m = WORLD_CONFIG.coastMargin;
    if (!terrainCanvas) {
      terrainCanvas = createOffscreenCanvas(w, h);
    }
    if (!terrainCanvas) {
      terrainReady = false;
      return false;
    }
    const tctx = terrainCanvas.getContext?.('2d');
    if (!tctx) {
      terrainReady = false;
      return false;
    }

    let tSeed = 4099;
    const tRand = () => {
      tSeed = (tSeed * 16807) % 2147483647;
      return (tSeed - 1) / 2147483646;
    };

    // 1. 晴空海面柔和渐层 + 靠近沙滩青绿浅水过渡带
    const seaGrad = tctx.createLinearGradient?.(0, 0, 0, h);
    if (seaGrad) {
      seaGrad.addColorStop(0, '#38BDF8');
      seaGrad.addColorStop(0.5, '#0EA5E9');
      seaGrad.addColorStop(1, '#0369A1');
      tctx.fillStyle = seaGrad;
    } else {
      tctx.fillStyle = '#0EA5E9';
    }
    tctx.fillRect(0, 0, w, h);

    // 浅水青绿潟湖过渡带（外环 + 内环）
    drawRoundedRectPath(tctx, m - 52, m - 52, w - (m - 52) * 2, h - (m - 52) * 2, 224);
    tctx.fillStyle = 'rgba(45, 212, 191, 0.34)';
    tctx.fill();

    drawRoundedRectPath(tctx, m - 28, m - 28, w - (m - 28) * 2, h - (m - 28) * 2, 204);
    tctx.fillStyle = 'rgba(103, 232, 249, 0.44)';
    tctx.fill();

    // 2. 海岸浅白浪花底边
    drawRoundedRectPath(tctx, m - 14, m - 14, w - (m - 14) * 2, h - (m - 14) * 2, 190);
    tctx.fillStyle = 'rgba(240, 249, 255, 0.84)';
    tctx.fill();

    // 3. 金色沙滩 + 贝壳/礁石/海星点缀
    drawRoundedRectPath(tctx, m, m, w - m * 2, h - m * 2, 175);
    tctx.fillStyle = '#FDE68A';
    tctx.fill();
    tctx.lineWidth = 4;
    tctx.strokeStyle = '#F59E0B';
    tctx.stroke();

    const gm = m + 42;
    const beachSpots = [];
    for (let i = 0; i < 52; i++) {
      const side = i % 4;
      let bx = 0;
      let by = 0;
      if (side === 0) {
        bx = m + 85 + tRand() * (w - m * 2 - 170);
        by = m + 10 + tRand() * 24;
      } else if (side === 1) {
        bx = m + 85 + tRand() * (w - m * 2 - 170);
        by = h - m - 10 - tRand() * 24;
      } else if (side === 2) {
        bx = m + 10 + tRand() * 24;
        by = m + 85 + tRand() * (h - m * 2 - 170);
      } else {
        bx = w - m - 10 - tRand() * 24;
        by = m + 85 + tRand() * (h - m * 2 - 170);
      }
      beachSpots.push({ x: bx, y: by, kind: i % 5, angle: tRand() * Math.PI * 2 });
    }
    for (const sp of beachSpots) {
      tctx.save();
      tctx.translate(sp.x, sp.y);
      tctx.rotate(sp.angle);
      if (sp.kind === 0 || sp.kind === 1) {
        // 小扇贝壳
        tctx.fillStyle = sp.kind === 0 ? '#FFF1F2' : '#FCE7F3';
        tctx.strokeStyle = '#94A3B8';
        tctx.lineWidth = 1.6;
        tctx.beginPath();
        tctx.moveTo(0, 6);
        tctx.arc(0, 2, 7, Math.PI * 1.15, Math.PI * 1.85);
        tctx.closePath();
        tctx.fill();
        tctx.stroke();
      } else if (sp.kind === 2) {
        // 海星
        tctx.fillStyle = '#FB7185';
        tctx.strokeStyle = '#9F1239';
        tctx.lineWidth = 1.5;
        tctx.beginPath();
        for (let k = 0; k < 10; k++) {
          const r = k % 2 === 0 ? 7.5 : 3.4;
          const a = (k / 10) * Math.PI * 2;
          if (k === 0) tctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else tctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        tctx.closePath();
        tctx.fill();
        tctx.stroke();
      } else {
        // 圆润小礁石/鹅卵石
        tctx.fillStyle = sp.kind === 3 ? '#CBD5E1' : '#94A3B8';
        tctx.strokeStyle = '#475569';
        tctx.lineWidth = 1.8;
        tctx.beginPath();
        tctx.ellipse(0, 0, 8.5, 6, 0, 0, Math.PI * 2);
        tctx.fill();
        tctx.stroke();
        tctx.fillStyle = 'rgba(255,255,255,0.45)';
        tctx.beginPath();
        tctx.ellipse(-2, -2, 3.2, 1.8, 0, 0, Math.PI * 2);
        tctx.fill();
      }
      tctx.restore();
    }

    // 4. 内圈绿草地（tile 贴图或格纹草地兜底）
    tctx.save();
    drawRoundedRectPath(tctx, gm, gm, w - gm * 2, h - gm * 2, 145);
    tctx.clip();
    if (assets.grassPattern) {
      tctx.fillStyle = assets.grassPattern;
      tctx.fillRect(gm, gm, w - gm * 2, h - gm * 2);
    } else {
      tctx.fillStyle = '#7ED957';
      tctx.fillRect(gm, gm, w - gm * 2, h - gm * 2);
      tctx.fillStyle = 'rgba(132, 204, 22, 0.32)';
      for (let gx = gm; gx < w - gm; gx += 120) {
        for (let gy = gm; gy < h - gm; gy += 120) {
          if (((gx + gy) / 120) % 2 === 0) {
            tctx.fillRect(gx, gy, 120, 120);
          }
        }
      }
    }
    tctx.restore();

    drawRoundedRectPath(tctx, gm, gm, w - gm * 2, h - gm * 2, 145);
    tctx.lineWidth = 3;
    tctx.strokeStyle = '#65A30D';
    tctx.stroke();

    // 5. 95 朵小花静态烘焙
    for (const fl of decorFlowers) {
      tctx.fillStyle = fl.color;
      tctx.beginPath();
      tctx.arc(fl.x, fl.y, fl.size, 0, Math.PI * 2);
      tctx.fill();
      tctx.fillStyle = '#F59E0B';
      tctx.beginPath();
      tctx.arc(fl.x, fl.y, fl.size * 0.38, 0, Math.PI * 2);
      tctx.fill();
    }

    // 6. 8 条放射小路彻底重做：错落圆润暖色鹅卵石步砖 + 深墨细边高光 + 路旁嫩绿小草丛
    const stonePalette = ['#FEF3C7', '#FDE68A', '#FED7AA', '#F5F5F4'];
    for (const pad of BUILD_PADS) {
      const dx = pad.x - WORLD_CONFIG.baseX;
      const dy = pad.y - WORLD_CONFIG.baseY;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const px = -uy;
      const py = ux;
      const pathAngle = Math.atan2(dy, dx);

      // 柔和浅砂底迹
      tctx.save();
      tctx.strokeStyle = 'rgba(254, 243, 199, 0.38)';
      tctx.lineWidth = 36;
      tctx.lineCap = 'round';
      tctx.beginPath();
      tctx.moveTo(WORLD_CONFIG.baseX + ux * 150, WORLD_CONFIG.baseY + uy * 150);
      tctx.lineTo(pad.x - ux * 28, pad.y - uy * 28);
      tctx.stroke();
      tctx.restore();

      let stepIdx = 0;
      for (let d = 166; d < len - 34; d += 23) {
        const cx = WORLD_CONFIG.baseX + ux * d;
        const cy = WORLD_CONFIG.baseY + uy * d;
        const latOffset = (stepIdx % 2 === 0 ? -1 : 1) * (5 + tRand() * 5);
        const sx = cx + px * latOffset;
        const sy = cy + py * latOffset;
        const rx = 11 + tRand() * 4;
        const ry = 8 + tRand() * 3;
        const rot = pathAngle + (tRand() - 0.5) * 0.45;

        tctx.save();
        tctx.translate(sx, sy);
        tctx.rotate(rot);
        tctx.fillStyle = stonePalette[(stepIdx + Math.floor(tRand() * 2)) % stonePalette.length];
        tctx.strokeStyle = '#475569';
        tctx.lineWidth = 2;
        tctx.beginPath();
        tctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        tctx.fill();
        tctx.stroke();

        // 鹅卵石左上角高光
        tctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        tctx.beginPath();
        tctx.ellipse(-rx * 0.26, -ry * 0.28, rx * 0.38, ry * 0.24, 0, 0, Math.PI * 2);
        tctx.fill();
        tctx.restore();

        // 路旁隔步点缀嫩绿小草丛
        if (stepIdx % 2 === 1) {
          const side = stepIdx % 4 === 1 ? 1 : -1;
          const gx = cx + px * side * (24 + tRand() * 6);
          const gy = cy + py * side * (24 + tRand() * 6);
          tctx.save();
          tctx.translate(gx, gy);
          tctx.fillStyle = '#4ADE80';
          tctx.strokeStyle = '#166534';
          tctx.lineWidth = 1.6;
          for (let b = -1; b <= 1; b++) {
            tctx.beginPath();
            tctx.ellipse(b * 4, -Math.abs(b) * 1.5 + 2, 3.2, 6, b * 0.35, 0, Math.PI * 2);
            tctx.fill();
            tctx.stroke();
          }
          tctx.restore();
        }
        stepIdx += 1;
      }
    }

    // 7. 中央基地广场重做：蓝白海洋罗盘纹石砖圆台 + 4 盏对称暖色小灯柱
    const bx = WORLD_CONFIG.baseX;
    const by = WORLD_CONFIG.baseY;
    tctx.save();
    // 外圈石砌圆台底座
    tctx.beginPath();
    tctx.arc(bx, by, 168, 0, Math.PI * 2);
    tctx.fillStyle = '#E2E8F0';
    tctx.fill();
    tctx.lineWidth = 5;
    tctx.strokeStyle = '#334155';
    tctx.stroke();

    // 外环 16 块石砖拼缝
    tctx.beginPath();
    tctx.arc(bx, by, 146, 0, Math.PI * 2);
    tctx.fillStyle = '#F8FAFC';
    tctx.fill();
    tctx.lineWidth = 2.5;
    tctx.strokeStyle = '#94A3B8';
    tctx.stroke();

    tctx.strokeStyle = '#CBD5E1';
    tctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      tctx.beginPath();
      tctx.moveTo(bx + Math.cos(a) * 146, by + Math.sin(a) * 146);
      tctx.lineTo(bx + Math.cos(a) * 168, by + Math.sin(a) * 168);
      tctx.stroke();
    }

    // 蓝白海洋罗盘纹圆盘
    tctx.beginPath();
    tctx.arc(bx, by, 134, 0, Math.PI * 2);
    tctx.fillStyle = '#E0F2FE';
    tctx.fill();
    tctx.lineWidth = 3;
    tctx.strokeStyle = '#0284C7';
    tctx.stroke();

    // 8 瓣海洋罗盘星芒
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const isMain = i % 2 === 0;
      const tipR = isMain ? 128 : 96;
      const sideR = 32;
      tctx.save();
      tctx.translate(bx, by);
      tctx.rotate(a);
      // 左半瓣（亮海蓝）
      tctx.fillStyle = isMain ? '#0EA5E9' : '#38BDF8';
      tctx.beginPath();
      tctx.moveTo(0, 0);
      tctx.lineTo(tipR, 0);
      tctx.lineTo(sideR, -14);
      tctx.closePath();
      tctx.fill();
      // 右半瓣（海浪白）
      tctx.fillStyle = '#FFFFFF';
      tctx.beginPath();
      tctx.moveTo(0, 0);
      tctx.lineTo(tipR, 0);
      tctx.lineTo(sideR, 14);
      tctx.closePath();
      tctx.fill();

      tctx.strokeStyle = '#0369A1';
      tctx.lineWidth = 1.6;
      tctx.beginPath();
      tctx.moveTo(0, 0);
      tctx.lineTo(tipR, 0);
      tctx.stroke();
      tctx.restore();
    }

    tctx.beginPath();
    tctx.arc(bx, by, 92, 0, Math.PI * 2);
    tctx.strokeStyle = 'rgba(2, 132, 199, 0.35)';
    tctx.lineWidth = 2.5;
    tctx.stroke();

    // 4 盏对称暖色小灯柱
    const lampOffsets = [
      [-106, -106],
      [106, -106],
      [-106, 106],
      [106, 106],
    ];
    for (const [lxOff, lyOff] of lampOffsets) {
      const lx = bx + lxOff;
      const ly = by + lyOff;
      // 底座阴影与石座
      tctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
      tctx.beginPath();
      tctx.ellipse(lx, ly + 6, 13, 6, 0, 0, Math.PI * 2);
      tctx.fill();

      tctx.fillStyle = '#64748B';
      tctx.strokeStyle = '#1E293B';
      tctx.lineWidth = 2.2;
      tctx.beginPath();
      tctx.arc(lx, ly + 2, 10, 0, Math.PI * 2);
      tctx.fill();
      tctx.stroke();

      // 灯柱立杆
      tctx.fillStyle = '#334155';
      drawRoundedRectPath(tctx, lx - 3, ly - 18, 6, 18, 2);
      tctx.fill();
      tctx.stroke();

      // 暖色灯笼头
      tctx.fillStyle = '#FEF08A';
      tctx.beginPath();
      tctx.arc(lx, ly - 21, 9, 0, Math.PI * 2);
      tctx.fill();
      tctx.stroke();

      tctx.fillStyle = '#F59E0B';
      tctx.beginPath();
      tctx.arc(lx, ly - 21, 4.5, 0, Math.PI * 2);
      tctx.fill();
    }
    tctx.restore();

    terrainReady = true;
    return true;
  }

  function bakeWarmGlow() {
    if (warmGlowCanvas) return;
    warmGlowCanvas = createOffscreenCanvas(128, 128);
    const gctx = warmGlowCanvas?.getContext?.('2d');
    if (!gctx) {
      warmGlowCanvas = null;
      return;
    }
    const g = gctx.createRadialGradient?.(64, 64, 6, 64, 64, 64);
    if (g) {
      g.addColorStop(0, 'rgba(255, 224, 130, 1)');
      g.addColorStop(0.55, 'rgba(255, 224, 130, 0.38)');
      g.addColorStop(1, 'rgba(255, 224, 130, 0)');
      gctx.fillStyle = g;
    } else {
      gctx.fillStyle = 'rgba(255, 224, 130, 0.45)';
    }
    gctx.beginPath();
    gctx.arc(64, 64, 64, 0, Math.PI * 2);
    gctx.fill();
  }

  bakeIslandTerrain();
  bakeWarmGlow();

  // ---------- 4. 游戏核心状态 ----------
  let rafId = 0;
  let lastTimestamp = 0;
  let destroyed = false;
  let running = false;
  let paused = false;
  let worldTime = 0;
  let hitstopTimer = 0;
  let hudSyncTimer = 0;
  let nightAlpha = 0;
  let avgFrameMs = 16.67;

  let currentDiff = DIFFICULTIES.standard;
  let currentOpts = {};
  let currentMode = 'classic'; // 'classic' | 'endless' | 'blitz'
  let currentWeaponId = 'blaster';
  let nextEntityId = 1;
  let wordDirector = null;
  let notifiedExpandedUnits = new Set();

  const state = {
    day: 1,
    wave: 1,
    phase: 'day', // 'day' | 'night' | 'blitz' | 'victory' | 'defeat'
    phaseTimer: 45,
    wood: 20,
    crystal: 15,
    combo: 0,
    maxCombo: 0,
    ultCharge: 0,
    wordsLearnedCount: 0,
    dayWordsCorrect: 0,
    buildingsBuilt: 0,
    kills: 0,
    blitzScore: 0,
    recentMasteredWord: '',
    bountyWord: null,
    wordProgress: null,
    recentWordIds: [],
    lastPadSignature: '',
    activePerks: {},
    pendingPerkChoices: null,
    perkAnswerCounter: 0,
    vampKillCounter: 0,
    towerOverdriveTimer: 0,
  };

  const base = {
    x: WORLD_CONFIG.baseX,
    y: WORLD_CONFIG.baseY,
    radius: WORLD_CONFIG.baseRadius,
    hp: WORLD_CONFIG.baseMaxHp,
    maxHp: WORLD_CONFIG.baseMaxHp,
    flashTimer: 0,
    squashX: 1,
    squashY: 1,
    tilt: 0,
  };

  const hero = {
    x: WORLD_CONFIG.baseX,
    y: WORLD_CONFIG.baseY + 110,
    radius: WORLD_CONFIG.heroRadius,
    hp: WORLD_CONFIG.heroMaxHp,
    maxHp: WORLD_CONFIG.heroMaxHp,
    facing: 1,
    aimAngle: 0,
    moving: false,
    animTime: 0,
    fireTimer: 0,
    actionTimer: 0,
    weaponRecoil: 0,
    ammo: 18,
    maxAmmo: 18,
    reloadTimer: 0,
    reloadDuration: 1.1,
    overloadTimer: 0,
    rollTimer: 0,
    rollCooldown: 0,
    rollDirX: 1,
    rollDirY: 0,
    invulnTimer: 0,
    flashTimer: 0,
    isDead: false,
    respawnTimer: 0,
    afterimages: [],
    squashX: 1,
    squashY: 1,
    tilt: 0,
    dustTimer: 0,
  };

  let pads = BUILD_PADS.map((pad) => ({ pad, building: null }));
  let activePad = null;
  let lockedTarget = null;
  let dayTargets = [];
  let wordCrates = [];
  let enemies = [];
  let fishDrones = [];
  let lootDrops = [];
  let projectiles = [];
  let frostTrails = [];
  let slashArcs = [];
  let shockwaves = [];
  let lightningArcs = [];
  let laserBeams = [];
  let particles = [];
  let popups = [];
  const ambientMotes = Array.from({ length: 14 }, (_, idx) => ({
    u: (idx * 0.271) % 1,
    v: (idx * 0.619) % 1,
    vx: 0.012 + (idx % 3) * 0.006,
    vy: 0.016 + (idx % 4) * 0.005,
    phase: idx * 0.85,
    size: 4.2 + (idx % 3) * 1.4,
    color: idx % 2 === 0 ? '#4ADE80' : '#84CC16',
  }));

  const waveCtrl = {
    spawnTimer: 0,
    spawnInterval: 2.2,
    spawnedCount: 0,
    bossSpawned: false,
    bossDefeated: false,
    crateTimer: 4.5,
  };

  // ---------- 4.5 肉鸽词条、弹药与词能查询工具 ----------
  function getPerkStack(perkId) {
    return state.activePerks[perkId] || 0;
  }

  function getWeaponConfig() {
    return WEAPON_MAP.get(currentWeaponId) || HERO_WEAPONS[0];
  }

  function getHeroMaxAmmo() {
    const weapon = getWeaponConfig();
    return (weapon.magSize || 18) + 6 * getPerkStack('big_mag');
  }

  function getHeroReloadDuration() {
    const weapon = getWeaponConfig();
    const baseSec = weapon.reloadSec || 1.1;
    const fastStack = getPerkStack('fast_reload');
    return Math.max(0.25, baseSec * Math.max(0.25, 1 - 0.25 * fastStack));
  }

  function getTowerMaxEnergy() {
    return Math.round(100 * (1 + 0.45 * getPerkStack('tower_battery')));
  }

  function getAvgTowerEnergy() {
    const towers = pads
      .map((s) => s.building)
      .filter((b) => b && (b.type === 'turret' || b.type === 'frost'));
    if (towers.length === 0) return 100;
    const totalPct = towers.reduce((sum, b) => {
      const maxE = b.maxEnergy || getTowerMaxEnergy();
      const curE = typeof b.energy === 'number' ? b.energy : maxE;
      return sum + clamp((curE / maxE) * 100, 0, 100);
    }, 0);
    return Math.round(totalPct / towers.length);
  }

  function startHeroReload() {
    if (hero.reloadTimer > 0) return;
    hero.maxAmmo = getHeroMaxAmmo();
    if (hero.ammo >= hero.maxAmmo) return;
    hero.reloadDuration = getHeroReloadDuration();
    hero.reloadTimer = hero.reloadDuration;
  }

  function finishHeroReload(withNova = true) {
    hero.maxAmmo = getHeroMaxAmmo();
    hero.ammo = hero.maxAmmo;
    hero.reloadTimer = 0;
    safeActionSfx('reload');

    if (withNova) {
      const fastStack = getPerkStack('fast_reload');
      if (fastStack > 0) {
        const waveR = 135 + 30 * fastStack;
        const waveDmg = 28 * fastStack;
        shockwaves.push({
          x: hero.x,
          y: hero.y,
          radius: 16,
          maxRadius: waveR,
          color: '#14B8A6',
          life: 0.3,
          maxLife: 0.3,
        });
        spawnParticles(hero.x, hero.y, 14, ['#14B8A6', '#5EEAD4', '#FFFFFF'], 70, 210, 4.5);
        spawnPopup(hero.x, hero.y - 48, '💨 换弹震波!', '#14B8A6', 1.05);
        for (const e of [...enemies]) {
          const d = Math.hypot(e.x - hero.x, e.y - hero.y);
          if (d <= waveR + e.radius) {
            damageEnemy(e, waveDmg, true, { fromHero: true });
            if (e.hp > 0 && e.type !== 'boss') {
              const push = clampToIsland(
                e.x + ((e.x - hero.x) / (d || 1)) * 65,
                e.y + ((e.y - hero.y) / (d || 1)) * 65,
                e.radius,
              );
              e.x = push.x;
              e.y = push.y;
            }
          }
        }
      }
    }
  }

  function rechargeAllTowers(fraction = 0.45, full = false) {
    let rechargedCount = 0;
    const maxE = getTowerMaxEnergy();
    for (const slot of pads) {
      const b = slot.building;
      if (!b || (b.type !== 'turret' && b.type !== 'frost')) continue;
      b.maxEnergy = maxE;
      const curE = typeof b.energy === 'number' ? b.energy : maxE;
      b.energy = full ? maxE : Math.min(maxE, curE + maxE * fraction);
      rechargedCount += 1;
      spawnPopup(slot.pad.x, slot.pad.y - 42, full ? '+⚡满能!' : '+⚡词能!', '#38BDF8', 0.92);
    }
    return rechargedCount;
  }

  function onWordMasteredReward(sourceX, sourceY, isCrate = false) {
    hero.maxAmmo = getHeroMaxAmmo();
    hero.ammo = hero.maxAmmo;
    hero.reloadTimer = 0;
    safeActionSfx('reload');
    spawnPopup(hero.x, hero.y - 72, '🔋 秒满弹!', '#38BDF8', 1.0);

    const overloadStack = getPerkStack('word_overload');
    if (overloadStack > 0) {
      hero.overloadTimer = Math.max(hero.overloadTimer, 4.0 * overloadStack);
      spawnPopup(hero.x, hero.y - 94, `🌟 词能狂热 ${4 * overloadStack}s!`, '#FACC15', 1.12);
    }

    const luckyStack = getPerkStack('lucky_crate');
    const fullEnergy = Boolean(isCrate && luckyStack > 0);
    rechargeAllTowers(0.45, fullEnergy);

    if (isCrate && luckyStack > 0 && !hero.isDead) {
      const healAmt = 15 * luckyStack;
      hero.hp = Math.min(hero.maxHp, hero.hp + healAmt);
      spawnPopup(sourceX, sourceY - 62, `🎁 +${healAmt}HP +满能!`, '#EC4899', 1.05);
    }
  }

  function syncFishDrones() {
    const targetCount = getPerkStack('fish_drone');
    while (fishDrones.length < targetCount) {
      fishDrones.push({
        id: nextEntityId++,
        angleOffset: (fishDrones.length / Math.max(1, targetCount)) * Math.PI * 2,
        x: hero.x + 52,
        y: hero.y,
        cooldown: 0.25 + fishDrones.length * 0.2,
        squashX: 1,
        squashY: 1,
        tilt: 0,
      });
    }
    if (fishDrones.length > targetCount) {
      fishDrones.length = targetCount;
    }
    for (let i = 0; i < fishDrones.length; i++) {
      fishDrones[i].angleOffset = (i / Math.max(1, fishDrones.length)) * Math.PI * 2;
    }
  }

  function recomputeBaseAndWallHp(prevThornStack, newThornStack) {
    const prevMult = 1 + 0.25 * prevThornStack;
    const newMult = 1 + 0.25 * newThornStack;
    const newBaseMax = Math.round(WORLD_CONFIG.baseMaxHp * newMult);
    const baseDelta = Math.max(0, newBaseMax - base.maxHp);
    base.maxHp = newBaseMax;
    base.hp = Math.min(base.maxHp, base.hp + baseDelta);

    for (const slot of pads) {
      const b = slot.building;
      if (!b || b.type !== 'wall') continue;
      const rawLvHp = BUILDINGS.wall.levels[b.level - 1].hp;
      const targetMax = Math.round(rawLvHp * newMult);
      const delta = Math.max(0, targetMax - b.maxHp);
      b.maxHp = targetMax;
      b.hp = Math.min(b.maxHp, b.hp + delta);
    }
    void prevMult;
  }

  function drawPerkChoices() {
    const eligible = PERK_POOL.filter((p) => getPerkStack(p.id) < p.maxStack);
    if (eligible.length === 0) return [];
    const copy = [...eligible];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, 3).map((p) => ({
      ...p,
      currentStack: getPerkStack(p.id),
      nextStack: getPerkStack(p.id) + 1,
    }));
  }

  function triggerPerkChoice(reason = 'words') {
    if (!running || state.phase === 'victory' || state.phase === 'defeat') return false;
    if (state.pendingPerkChoices && state.pendingPerkChoices.length > 0) return false;
    const choices = drawPerkChoices();
    if (choices.length === 0) return false;
    state.pendingPerkChoices = choices;
    paused = true;
    callbacks.onPerkChoice?.({ choices, reason });
    emitStateChange(true);
    return true;
  }

  function selectPerk(perkId) {
    const cfg = PERK_MAP.get(perkId);
    if (!cfg) return false;
    const prevStack = getPerkStack(perkId);
    if (prevStack >= cfg.maxStack) {
      state.pendingPerkChoices = null;
      paused = false;
      emitStateChange(true);
      return false;
    }

    const nextStack = prevStack + 1;
    state.activePerks[perkId] = nextStack;
    state.pendingPerkChoices = null;

    if (perkId === 'fish_drone') {
      syncFishDrones();
    } else if (perkId === 'thorn_wall') {
      recomputeBaseAndWallHp(prevStack, nextStack);
    } else if (perkId === 'big_mag') {
      const prevMax = hero.maxAmmo;
      hero.maxAmmo = getHeroMaxAmmo();
      hero.ammo = Math.min(hero.maxAmmo, hero.ammo + Math.max(0, hero.maxAmmo - prevMax));
    } else if (perkId === 'fast_reload') {
      hero.reloadDuration = getHeroReloadDuration();
      if (hero.reloadTimer > 0) {
        hero.reloadTimer = Math.min(hero.reloadTimer, hero.reloadDuration);
      }
    } else if (perkId === 'tower_battery') {
      const newMax = getTowerMaxEnergy();
      for (const slot of pads) {
        const b = slot.building;
        if (!b || (b.type !== 'turret' && b.type !== 'frost')) continue;
        const oldMax = b.maxEnergy || 100;
        const delta = Math.max(0, newMax - oldMax);
        b.maxEnergy = newMax;
        b.energy = Math.min(newMax, (typeof b.energy === 'number' ? b.energy : oldMax) + delta);
      }
    }

    try {
      audio?.playActionSfx?.('perk');
    } catch {
      safeSfx('success', { volume: 0.75 });
    }
    spawnParticles(hero.x, hero.y - 10, 22, [cfg.color, '#FFC312', '#FFFFFF'], 80, 240, 5.5);
    spawnPopup(hero.x, hero.y - 54, `${cfg.icon} ${cfg.name} Lv.${nextStack}!`, cfg.color || '#FFC312', 1.25);
    applySquash(hero, 0.84, 1.22);

    paused = false;
    updateActivePad(true);
    emitStateChange(true);
    return true;
  }

  function handleUnitExpanded(expandedUnit) {
    if (!expandedUnit || !expandedUnit.id) return;
    if (notifiedExpandedUnits.has(expandedUnit.id)) return;
    notifiedExpandedUnits.add(expandedUnit.id);
    safeActionSfx('unit_unlock');
    spawnParticles(hero.x, hero.y - 16, 28, INK_PALETTE, 90, 260, 6);
    spawnPopup(hero.x, hero.y - 64, `🎉 解锁 ${expandedUnit.unitLabel}!`, '#FFC312', 1.28);
    callbacks.onToast?.(
      `🎉 掌握本单元！活水词库解锁：${expandedUnit.unitLabel} ${expandedUnit.title}`,
      'success',
    );
  }

  function recordWordResult(wordId, isCorrect) {
    if (!wordId) return;
    if (wordDirector && typeof wordDirector.recordSessionResult === 'function') {
      try {
        const res = wordDirector.recordSessionResult(wordId, isCorrect);
        if (res?.progress) state.wordProgress = res.progress;
        if (res?.expandedUnit) handleUnitExpanded(res.expandedUnit);
        return;
      } catch {
        // fallback below
      }
    }
    try {
      memory?.recordReview?.(wordId, isCorrect);
    } catch {
      // ignore
    }
  }

  // ---------- 5. 词库读取与悬赏抽取 ----------
  function getWordPool() {
    if (Array.isArray(currentOpts.words) && currentOpts.words.length >= 4) {
      return currentOpts.words;
    }
    try {
      if (typeof memory?.getAllWords === 'function') {
        const list = memory.getAllWords(currentOpts.packId);
        if (Array.isArray(list) && list.length >= 4) return list;
      }
      if (typeof memory?.getWords === 'function') {
        const list = memory.getWords(currentOpts.packId);
        if (Array.isArray(list) && list.length >= 4) return list;
      }
      if (typeof memory?.selectRoundWords === 'function') {
        const list = memory.selectRoundWords(currentOpts.unitId || null, 45);
        if (Array.isArray(list) && list.length >= 4) return list;
      }
      if (Array.isArray(memory?.words) && memory.words.length >= 4) {
        return memory.words;
      }
    } catch {
      // 忽略外部 memory 读取异常
    }
    return FALLBACK_WORDS;
  }

  function pickBountySet(distractorCount = 2) {
    const count = Math.max(1, distractorCount);
    if (wordDirector && typeof wordDirector.nextBountyWord === 'function') {
      try {
        const dirRes = wordDirector.nextBountyWord(state.recentWordIds);
        if (dirRes?.progress) state.wordProgress = dirRes.progress;
        if (dirRes?.expandedUnit) handleUnitExpanded(dirRes.expandedUnit);
        const chosen = dirRes?.word;
        if (chosen && chosen.id && chosen.en) {
          const distractors = wordDirector.pickDistractors?.(chosen, count) || [];
          if (Array.isArray(distractors) && distractors.length >= count) {
            return {
              bountyWord: chosen,
              distractors: distractors.slice(0, count),
              expandedUnit: dirRes.expandedUnit || null,
              progress: dirRes.progress || wordDirector.getProgress?.() || null,
            };
          }
        }
      } catch {
        // fallback below
      }
    }

    if (typeof memory?.pickBountyWord === 'function' && typeof memory?.pickDistractors === 'function') {
      try {
        const chosen = memory.pickBountyWord(currentOpts.unitScope || 'all', state.recentWordIds);
        if (chosen && chosen.id && chosen.en) {
          const distractors = memory.pickDistractors(chosen, count, currentOpts.unitScope || 'all');
          if (Array.isArray(distractors) && distractors.length >= count) {
            return { bountyWord: chosen, distractors: distractors.slice(0, count) };
          }
        }
      } catch {
        // fallback below
      }
    }

    if (typeof memory?.pickBountySet === 'function') {
      try {
        const res = memory.pickBountySet(state.recentWordIds);
        if (res && res.bountyWord && Array.isArray(res.distractors) && res.distractors.length >= count) {
          return { bountyWord: res.bountyWord, distractors: res.distractors.slice(0, count) };
        }
      } catch {
        // fallback below
      }
    }

    const pool = getWordPool();
    const recentSet = new Set(state.recentWordIds);
    const candidates = pool.filter((w) => w && w.en && !recentSet.has(w.id));
    const usable = candidates.length >= count + 1 ? candidates : pool;

    const scored = usable.map((w) => {
      let priority = Math.random() * 2;
      try {
        const cs = memory?.getCardState?.(w.id);
        if (cs) {
          if (cs.lapses > 0) priority += 4;
          if (cs.due && new Date(cs.due).getTime() <= Date.now()) priority += 3;
          if ((cs.reps || 0) === 0) priority += 1.5;
        }
      } catch {
        // ignore
      }
      return { word: w, priority };
    });
    scored.sort((a, b) => b.priority - a.priority);

    const topN = Math.min(5, scored.length);
    const chosen = scored[Math.floor(Math.random() * topN)].word;

    const others = pool.filter(
      (w) => w && w.en && w.id !== chosen.id && w.en.toLowerCase() !== chosen.en.toLowerCase(),
    );
    others.sort((a, b) => {
      const aSame = a.unitId === chosen.unitId ? -3 : 0;
      const bSame = b.unitId === chosen.unitId ? -3 : 0;
      const aLen = Math.abs(a.en.length - chosen.en.length);
      const bLen = Math.abs(b.en.length - chosen.en.length);
      return (aSame + aLen + Math.random() * 2) - (bSame + bLen + Math.random() * 2);
    });

    const distractors = others.slice(0, count);
    while (distractors.length < count) {
      const fb = FALLBACK_WORDS[(distractors.length + 3) % FALLBACK_WORDS.length];
      distractors.push(fb.id === chosen.id ? FALLBACK_WORDS[0] : fb);
    }

    return { bountyWord: chosen, distractors };
  }

  function clampToIsland(x, y, pad = 28) {
    const m = WORLD_CONFIG.coastMargin + pad;
    return {
      x: clamp(x, m, WORLD_CONFIG.width - m),
      y: clamp(y, m, WORLD_CONFIG.height - m),
    };
  }

  function spawnDayTargetsForBounty() {
    dayTargets = [];
    const isBlitz = currentMode === 'blitz';
    const targetTotal = isBlitz ? 4 : WORLD_CONFIG.dayTargetCount;
    const { bountyWord, distractors } = pickBountySet(targetTotal - 1);
    state.bountyWord = bountyWord;
    state.recentWordIds.push(bountyWord.id);
    if (state.recentWordIds.length > 8) state.recentWordIds.shift();

    const kinds = isBlitz
      ? ['word_slime', 'word_slime', 'word_slime', 'word_slime']
      : ['tree', 'crystal', 'word_slime'];

    const entries = [{ word: bountyWord, isCorrect: true }];
    for (let i = 0; i < targetTotal - 1; i++) {
      entries.push({ word: distractors[i], isCorrect: false });
    }
    for (let i = entries.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [entries[i], entries[j]] = [entries[j], entries[i]];
    }

    const baseAngle = randRange(0, Math.PI * 2);
    for (let i = 0; i < targetTotal; i++) {
      const entry = entries[i % entries.length];
      const kind = isBlitz ? 'word_slime' : kinds[(i + state.wordsLearnedCount) % kinds.length];

      let tx = WORLD_CONFIG.baseX;
      let ty = WORLD_CONFIG.baseY;
      for (let attempt = 0; attempt < 26; attempt++) {
        const ang = baseAngle + i * ((Math.PI * 2) / targetTotal) + randRange(-0.34, 0.34);
        const dist = isBlitz ? randRange(240, 440) : randRange(310, 540);
        const clamped = clampToIsland(
          WORLD_CONFIG.baseX + Math.cos(ang) * dist,
          WORLD_CONFIG.baseY + Math.sin(ang) * dist,
          65,
        );
        const tooCloseToBase = dist2(clamped.x, clamped.y, WORLD_CONFIG.baseX, WORLD_CONFIG.baseY) < (isBlitz ? 200 * 200 : 260 * 260);
        const tooCloseToHero = dist2(clamped.x, clamped.y, hero.x, hero.y) < 135 * 135;
        const tooCloseToPad = !isBlitz && pads.some((p) => dist2(clamped.x, clamped.y, p.pad.x, p.pad.y) < 95 * 95);
        const tooCloseToOther = dayTargets.some((t) => dist2(clamped.x, clamped.y, t.x, t.y) < 210 * 210);
        tx = clamped.x;
        ty = clamped.y;
        if (!tooCloseToBase && !tooCloseToHero && !tooCloseToPad && !tooCloseToOther) break;
      }

      const targetHp = isBlitz ? (entry.isCorrect ? 34 : 28) : entry.isCorrect ? 42 : 34;
      dayTargets.push({
        id: nextEntityId++,
        kind,
        x: tx,
        y: ty,
        anchorX: tx,
        anchorY: ty,
        wanderAngle: randRange(0, Math.PI * 2),
        wanderSpeed: isBlitz ? randRange(1.8, 2.5) : 1.1,
        facing: tx >= hero.x ? -1 : 1,
        radius: kind === 'word_slime' ? 28 : 34,
        hp: targetHp,
        maxHp: targetHp,
        word: entry.word,
        isCorrect: entry.isCorrect,
        flashTimer: 0,
        stunTimer: 0,
        wobbleTimer: 0,
        squashX: 1,
        squashY: 1,
        tilt: 0,
      });
    }

    callbacks.onBountyChange?.(bountyWord);
    emitStateChange(true);
  }

  function spawnNightWordCrates() {
    wordCrates = [];
    const { bountyWord, distractors } = pickBountySet(1);
    state.bountyWord = bountyWord;
    state.recentWordIds.push(bountyWord.id);
    if (state.recentWordIds.length > 8) state.recentWordIds.shift();

    const entries = [
      { word: bountyWord, isCorrect: true },
      { word: distractors[0], isCorrect: false },
    ];
    if (Math.random() < 0.5) entries.reverse();

    const baseAngle = randRange(0, Math.PI * 2);
    for (let i = 0; i < 2; i++) {
      let cx = base.x;
      let cy = base.y;
      for (let attempt = 0; attempt < 20; attempt++) {
        const ang = baseAngle + i * Math.PI + randRange(-0.5, 0.5);
        const dist = randRange(235, 420);
        const cl = clampToIsland(base.x + Math.cos(ang) * dist, base.y + Math.sin(ang) * dist, 60);
        const tooCloseToBase = dist2(cl.x, cl.y, base.x, base.y) < 205 * 205;
        const tooCloseToHero = dist2(cl.x, cl.y, hero.x, hero.y) < 120 * 120;
        const tooCloseToPad = pads.some((p) => dist2(cl.x, cl.y, p.pad.x, p.pad.y) < 85 * 85);
        const tooCloseToOther = wordCrates.some((c) => dist2(cl.x, cl.y, c.x, c.y) < 200 * 200);
        cx = cl.x;
        cy = cl.y;
        if (!tooCloseToBase && !tooCloseToHero && !tooCloseToPad && !tooCloseToOther) break;
      }

      const ent = entries[i];
      wordCrates.push({
        id: nextEntityId++,
        x: cx,
        y: cy,
        radius: 30,
        hp: ent.isCorrect ? 36 : 30,
        maxHp: ent.isCorrect ? 36 : 30,
        word: ent.word,
        isCorrect: ent.isCorrect,
        flashTimer: 0,
        stunTimer: 0,
        bobPhase: randRange(0, Math.PI * 2),
        squashX: 0.78,
        squashY: 1.28,
        tilt: 0,
      });
    }

    spawnPopup(base.x, base.y - 108, '🎁 单词金宝箱空投!', '#FFC312', 1.2);
    callbacks.onBountyChange?.(bountyWord);
    emitStateChange(true);
  }

  // ---------- 6. 特效、飘字与音效助手 ----------
  function spawnParticles(x, y, count, colors = INK_PALETTE, speedMin = 60, speedMax = 210, radius = 5) {
    if (particles.length > 260) {
      particles.splice(0, Math.min(particles.length - 200, count));
    }
    for (let i = 0; i < count; i++) {
      const ang = randRange(0, Math.PI * 2);
      const spd = randRange(speedMin, speedMax);
      const life = randRange(0.28, 0.58);
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - randRange(20, 60),
        color: colors[i % colors.length],
        radius: radius * randRange(0.7, 1.35),
        life,
        maxLife: life,
      });
    }
  }

  function spawnPopup(x, y, text, color = '#FFFFFF', scale = 1) {
    if (popups.length > 42) popups.shift();
    popups.push({
      x,
      y,
      vy: -56,
      text,
      color,
      scale,
      life: 0.95,
      maxLife: 0.95,
    });
  }

  function addShake(amount) {
    shakeMag = Math.max(shakeMag, amount);
  }

  function playPickupAudio() {
    try {
      if (typeof audio?.playActionSfx === 'function') {
        audio.playActionSfx('pickup');
      } else if (typeof audio?.playPickup === 'function') {
        audio.playPickup();
      } else {
        audio?.playSfx?.('success', { volume: 0.45, rate: 1.35 });
      }
    } catch {
      // ignore
    }
  }

  function playComboAudio(combo) {
    try {
      if (typeof audio?.playComboTone === 'function') {
        audio.playComboTone(combo);
      } else if (typeof audio?.playComboNote === 'function') {
        audio.playComboNote(combo);
      } else {
        audio?.playSfx?.('combo', { volume: 0.7 });
      }
    } catch {
      // ignore
    }
  }

  function safeSfx(name, opts) {
    try {
      audio?.playSfx?.(name, opts);
    } catch {
      // ignore
    }
  }

  function safeActionSfx(kind) {
    try {
      audio?.playActionSfx?.(kind);
    } catch {
      // ignore
    }
  }

  // ---------- 7. 词靶与金宝箱结算 ----------
  function spawnLootBurst(x, y, woodTotal, crystalTotal) {
    if (currentMode === 'blitz') return; // 突袭模式专注割草找词与积分
    const woodOrbs = Math.max(1, Math.min(5, Math.ceil(woodTotal / 3)));
    const crystalOrbs = Math.max(1, Math.min(4, Math.ceil(crystalTotal / 3)));

    const splitAmount = (total, n) => {
      const arr = [];
      let rem = total;
      for (let i = 0; i < n; i++) {
        const val = i === n - 1 ? rem : Math.max(1, Math.floor(total / n));
        rem -= val;
        arr.push(val);
      }
      return arr;
    };

    if (woodTotal > 0) {
      splitAmount(woodTotal, woodOrbs).forEach((val) => {
        const ang = randRange(0, Math.PI * 2);
        const spd = randRange(90, 175);
        lootDrops.push({
          id: nextEntityId++,
          kind: 'wood',
          value: val,
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          bobPhase: randRange(0, Math.PI * 2),
          life: 30,
        });
      });
    }

    if (crystalTotal > 0) {
      splitAmount(crystalTotal, crystalOrbs).forEach((val) => {
        const ang = randRange(0, Math.PI * 2);
        const spd = randRange(90, 175);
        lootDrops.push({
          id: nextEntityId++,
          kind: 'crystal',
          value: val,
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          bobPhase: randRange(0, Math.PI * 2),
          life: 30,
        });
      });
    }
  }

  function autoCollectAllLoot() {
    if (lootDrops.length === 0) return;
    let gained = false;
    const magnetStack = getPerkStack('giant_magnet');
    for (const d of lootDrops) {
      if (d.kind === 'wood') state.wood += d.value;
      else state.crystal += d.value;
      if (magnetStack > 0 && !hero.isDead) {
        hero.hp = Math.min(hero.maxHp, hero.hp + 2 * magnetStack);
      }
      gained = true;
    }
    lootDrops = [];
    if (gained) {
      playPickupAudio();
      emitStateChange(true);
    }
  }

  function applyVampOnWord() {
    const vampStack = getPerkStack('vamp_combo');
    if (vampStack <= 0) return;
    if (!hero.isDead) {
      hero.hp = Math.min(hero.maxHp, hero.hp + 8 * vampStack);
    }
    base.hp = Math.min(base.maxHp, base.hp + 15 * vampStack);
    spawnPopup(hero.x, hero.y - 72, `💖 +${8 * vampStack}HP`, '#F43F5E', 0.95);
  }

  function handleCorrectTargetBroken(target) {
    const mult = currentDiff.rewardMult || 1;
    const wordCritBonus = 1 + 0.3 * getPerkStack('word_crit');
    const woodGain = Math.round((target.kind === 'tree' ? 12 : 9) * mult * wordCritBonus);
    const crystalGain = Math.round((target.kind === 'crystal' ? 10 : 7) * mult * wordCritBonus);

    if (currentMode !== 'blitz') {
      const instantWood = Math.ceil(woodGain * 0.55);
      const instantCrystal = Math.ceil(crystalGain * 0.55);
      state.wood += instantWood;
      state.crystal += instantCrystal;
      spawnLootBurst(target.x, target.y, Math.max(2, woodGain - instantWood), Math.max(2, crystalGain - instantCrystal));
    }

    spawnParticles(target.x, target.y, currentMode === 'blitz' ? 28 : 18, INK_PALETTE, 85, 270, 6);
    addShake(5);

    state.combo += 1;
    state.maxCombo = Math.max(state.maxCombo, state.combo);
    state.ultCharge = Math.min(100, state.ultCharge + 28);
    state.wordsLearnedCount += 1;
    state.dayWordsCorrect += 1;
    state.perkAnswerCounter += 1;
    if (state.bountyWord?.en) {
      state.recentMasteredWord = state.bountyWord.en;
    }

    if (currentMode === 'blitz') {
      const scoreAdd = Math.round((120 + state.combo * 38) * wordCritBonus);
      state.blitzScore += scoreAdd;
      shockwaves.push({
        x: target.x,
        y: target.y,
        radius: 18,
        maxRadius: 180,
        color: 'rainbow',
        life: 0.35,
        maxLife: 0.35,
      });
      spawnPopup(target.x, target.y - 58, `+${scoreAdd} 分!`, '#FACC15', 1.2);
    }

    applyVampOnWord();
    onWordMasteredReward(target.x, target.y, false);
    recordWordResult(state.bountyWord?.id, true);

    playComboAudio(state.combo);
    spawnPopup(target.x, target.y - 36, `✨ ${target.word.en}!`, '#FFC312', 1.25);
    if (state.combo >= 2) {
      spawnPopup(hero.x, hero.y - 54, `COMBO ×${state.combo}!`, '#84CC16', 1.15);
    }

    callbacks.onCorrectFeedback?.({
      word: state.bountyWord,
      combo: state.combo,
      woodGain,
      crystalGain,
      blitzScore: state.blitzScore,
    });

    for (const old of dayTargets) {
      if (old.id !== target.id) {
        spawnParticles(old.x, old.y, 6, ['#E2E8F0', '#BAE6FD'], 40, 110, 4);
      }
    }
    spawnDayTargetsForBounty();

    const threshold = currentMode === 'blitz' ? 3 : 4;
    if (state.perkAnswerCounter >= threshold) {
      state.perkAnswerCounter = 0;
      triggerPerkChoice(currentMode === 'blitz' ? 'blitz_words' : 'day_words');
    }
  }

  function handleWrongTargetHit(target) {
    const dx = hero.x - target.x;
    const dy = hero.y - target.y;
    const d = Math.hypot(dx, dy) || 1;
    const clamped = clampToIsland(hero.x + (dx / d) * 46, hero.y + (dy / d) * 46, hero.radius);
    hero.x = clamped.x;
    hero.y = clamped.y;

    if (hero.hp > 1) {
      hero.hp = Math.max(1, hero.hp - 6);
    }
    hero.flashTimer = 0.28;
    applySquash(hero, 0.8, 1.24, -hero.facing * 0.12);
    state.combo = 0;

    target.stunTimer = 1.0;
    target.hp = target.maxHp;
    target.flashTimer = 0.35;
    applySquash(target, 0.78, 1.26);

    recordWordResult(state.bountyWord?.id, false);

    safeSfx('error', { volume: 0.65 });
    try {
      audio?.speakWord?.(state.bountyWord.en);
    } catch {
      // ignore
    }

    addShake(4);
    spawnParticles(target.x, target.y, 10, ['#FB7185', '#FDE047', '#CBD5E1'], 60, 180, 5);
    spawnPopup(hero.x, hero.y - 46, `-6 HP · 是 ${state.bountyWord.en}`, '#FB7185', 1.1);

    callbacks.onWrongFeedback?.({
      targetWord: target.word,
      expectedWord: state.bountyWord,
    });
    emitStateChange(true);
  }

  function damageDayTarget(target, dmg) {
    if (!target || target.stunTimer > 0 || target.hp <= 0) return;
    target.hp -= dmg;
    target.flashTimer = 0.12;
    target.wobbleTimer = 0.22;
    applySquash(target, 0.82, 1.22, randRange(-0.1, 0.1));
    spawnParticles(target.x, target.y - 10, 6, INK_PALETTE, 50, 160, 4);
    spawnPopup(target.x + randRange(-14, 14), target.y - 24, `-${Math.round(dmg)}`, '#FFFFFF', 0.9);
    safeSfx('impact', { volume: 0.45, rate: randRange(0.95, 1.15) });

    if (target.hp <= 0) {
      if (target.isCorrect) {
        handleCorrectTargetBroken(target);
      } else {
        handleWrongTargetHit(target);
      }
    }
  }

  function triggerCrateReward(crate) {
    const wordCritBonus = 1 + 0.3 * getPerkStack('word_crit');
    const woodBonus = Math.round(10 * wordCritBonus);
    const crystalBonus = Math.round(10 * wordCritBonus);
    state.wood += woodBonus;
    state.crystal += crystalBonus;
    spawnLootBurst(crate.x, crate.y, 6, 6);

    state.combo += 1;
    state.maxCombo = Math.max(state.maxCombo, state.combo);
    state.ultCharge = Math.min(100, state.ultCharge + 24);
    state.wordsLearnedCount += 1;
    if (state.bountyWord?.en) state.recentMasteredWord = state.bountyWord.en;
    applyVampOnWord();
    onWordMasteredReward(crate.x, crate.y, true);
    recordWordResult(state.bountyWord?.id, true);

    // 击破单词金宝箱震碎场上词盾护法护盾
    let brokeAnyShield = false;
    for (const e of enemies) {
      if (e.type === 'shield_brute' && !e.shieldBroken && e.hp > 0) {
        e.shieldBroken = true;
        brokeAnyShield = true;
        spawnParticles(e.x, e.y - 6, 14, ['#38BDF8', '#BAE6FD', '#FFFFFF'], 80, 220, 5);
        spawnPopup(e.x, e.y - 42, '🛡️ 护盾震碎!', '#38BDF8', 1.15);
      }
    }
    if (brokeAnyShield) {
      safeActionSfx('shield_break');
    }

    safeActionSfx('crate');
    playComboAudio(state.combo);
    spawnParticles(crate.x, crate.y, 26, ['#FACC15', '#38BDF8', '#F97316', '#FFFFFF'], 90, 270, 6);
    addShake(7);

    // 三大爽爆奖励随机之一（若无可选词条则退化为前两种之一）
    const hasPerksLeft = PERK_POOL.some((p) => getPerkStack(p.id) < p.maxStack);
    const roll = Math.random();
    if (roll < 0.36) {
      // 1) 全屏雷霆清怪
      safeActionSfx('lightning');
      spawnPopup(crate.x, crate.y - 44, '⚡ 全屏雷霆清怪!', '#FACC15', 1.35);
      const thunderDmg = 85 + state.wave * 15;
      const snap = [...enemies];
      for (const e of snap) {
        lightningArcs.push({
          x1: crate.x,
          y1: crate.y - 20,
          x2: e.x,
          y2: e.y - 8,
          color: '#FACC15',
          life: 0.22,
          maxLife: 0.22,
        });
        damageEnemy(e, e.type === 'boss' ? Math.round(thunderDmg * 1.4) : thunderDmg, true, { fromHero: true });
      }
      callbacks.onToast?.('⚡ 金宝箱奖励：全屏雷霆清怪！', 'success');
    } else if (roll < 0.72 || !hasPerksLeft) {
      // 2) 全场炮塔超载 8s
      state.towerOverdriveTimer = 8.0;
      safeActionSfx('upgrade');
      spawnPopup(crate.x, crate.y - 44, '🔥 全场炮塔超载 8s!', '#F97316', 1.35);
      callbacks.onToast?.('🔥 金宝箱奖励：全场炮塔超载 8 秒！', 'success');
    } else {
      // 3) 惊喜技能三选一
      spawnPopup(crate.x, crate.y - 44, '🎁 惊喜技能三选一!', '#A78BFA', 1.35);
      triggerPerkChoice('crate');
    }

    callbacks.onCorrectFeedback?.({
      word: state.bountyWord,
      combo: state.combo,
      woodGain: woodBonus,
      crystalGain: crystalBonus,
    });
  }

  function damageWordCrate(crate, dmg) {
    if (!crate || crate.stunTimer > 0 || crate.hp <= 0) return;
    crate.hp -= dmg;
    crate.flashTimer = 0.14;
    applySquash(crate, 0.8, 1.24);
    spawnParticles(crate.x, crate.y - 8, 6, ['#FACC15', '#F97316'], 50, 150, 4);
    spawnPopup(crate.x, crate.y - 26, `-${Math.round(dmg)}`, '#FACC15', 0.9);
    safeSfx('impact', { volume: 0.45, rate: 1.1 });

    if (crate.hp <= 0) {
      if (crate.isCorrect) {
        wordCrates = [];
        triggerCrateReward(crate);
        emitStateChange(true);
      } else {
        handleWrongTargetHit(crate);
      }
    }
  }

  // ---------- 8. 8 基座建造 / 升级(含 Lv3 双分支) / 修复 / 拆除 ----------
  function computePadInfo(padSlot) {
    if (!padSlot || currentMode === 'blitz') return null;
    const { pad, building } = padSlot;
    if (!building) {
      const recType = pad.hintType || 'turret';
      const cost = BUILDINGS[recType].levels[0];
      return {
        pad,
        building: null,
        recommendedType: recType,
        canBuild: state.wood >= cost.wood && state.crystal >= cost.crystal,
        canUpgrade: false,
        canRepair: false,
        canDemolish: false,
        nextCost: { wood: cost.wood, crystal: cost.crystal },
        repairCost: null,
        costsByType: {
          wall: BUILDINGS.wall.levels[0],
          turret: BUILDINGS.turret.levels[0],
          frost: BUILDINGS.frost.levels[0],
          windmill: BUILDINGS.windmill.levels[0],
        },
      };
    }

    const cfg = BUILDINGS[building.type];
    const currLv = cfg.levels[building.level - 1];
    const nextLv = building.level < 3 ? cfg.levels[building.level] : null;
    const needsRepair = building.hp < building.maxHp;
    const repairCost = needsRepair
      ? {
          wood: Math.max(2, Math.round(currLv.wood * 0.25)),
          crystal: currLv.crystal > 0 ? Math.max(1, Math.round(currLv.crystal * 0.2)) : 0,
        }
      : null;

    return {
      pad,
      building: { ...building },
      recommendedType: building.type,
      canBuild: false,
      canUpgrade: Boolean(nextLv && state.wood >= nextLv.wood && state.crystal >= nextLv.crystal),
      canRepair: Boolean(
        repairCost && state.wood >= repairCost.wood && state.crystal >= repairCost.crystal,
      ),
      canDemolish: true,
      refundWood: Math.floor((building.investedWood || currLv.wood) * 0.7),
      refundCrystal: Math.floor((building.investedCrystal || currLv.crystal) * 0.7),
      branches: building.level === 2 && cfg.branches ? cfg.branches : null,
      nextCost: nextLv ? { wood: nextLv.wood, crystal: nextLv.crystal } : null,
      repairCost,
    };
  }

  function updateActivePad(forceEmit = false) {
    if (currentMode === 'blitz') {
      activePad = null;
      if (state.lastPadSignature !== 'none') {
        state.lastPadSignature = 'none';
        callbacks.onPadNear?.(null);
      }
      return;
    }

    let closest = null;
    let bestD2 = 85 * 85;
    for (const slot of pads) {
      const d2 = dist2(hero.x, hero.y, slot.pad.x, slot.pad.y);
      if (d2 <= bestD2) {
        bestD2 = d2;
        closest = slot;
      }
    }
    activePad = closest;
    const info = computePadInfo(activePad);
    const sig = info
      ? `${info.pad.id}:${info.building ? `${info.building.type}-${info.building.level}-${info.building.branchId || ''}-${Math.round(info.building.hp)}` : 'empty'}:${state.wood}:${state.crystal}`
      : 'none';
    if (forceEmit || sig !== state.lastPadSignature) {
      state.lastPadSignature = sig;
      callbacks.onPadNear?.(info);
    }
  }

  function buildAtActivePad(type = 'wall') {
    if (!running || currentMode === 'blitz' || state.phase === 'victory' || state.phase === 'defeat') return false;
    if (!activePad || activePad.building) return false;
    const cfg = BUILDINGS[type];
    if (!cfg) return false;
    const lv1 = cfg.levels[0];
    if (state.wood < lv1.wood || state.crystal < lv1.crystal) {
      spawnPopup(activePad.pad.x, activePad.pad.y - 34, '资源不足!', '#FB7185', 1);
      safeSfx('error', { volume: 0.45 });
      return false;
    }

    state.wood -= lv1.wood;
    state.crystal -= lv1.crystal;
    state.buildingsBuilt += 1;

    const thornStack = getPerkStack('thorn_wall');
    const hpBonus = type === 'wall' ? 1 + 0.25 * thornStack : 1;
    const maxHp = Math.round(lv1.hp * hpBonus);
    const towerMaxE = getTowerMaxEnergy();

    activePad.building = {
      type,
      level: 1,
      hp: maxHp,
      maxHp,
      energy: type === 'turret' || type === 'frost' ? towerMaxE : 100,
      maxEnergy: type === 'turret' || type === 'frost' ? towerMaxE : 100,
      investedWood: lv1.wood,
      investedCrystal: lv1.crystal,
      cooldown: type === 'windmill' ? lv1.rate * 0.4 : 0.15,
      enchantWord: '',
      branchId: null,
      branchName: '',
      aimAngle: 0,
      recoil: 0,
      spinAngle: 0,
      muzzleFlashTimer: 0,
      flashTimer: 0,
      squashX: 0.78,
      squashY: 1.28,
      tilt: 0,
    };

    safeActionSfx('build');
    safeSfx('support', { volume: 0.72 });
    spawnParticles(activePad.pad.x, activePad.pad.y, 14, ['#FFC312', cfg.accent, '#FFFFFF'], 60, 190, 5);
    spawnPopup(activePad.pad.x, activePad.pad.y - 36, `建造 ${cfg.name}!`, '#FFC312', 1.1);
    updateActivePad(true);
    emitStateChange(true);
    return true;
  }

  function upgradeActivePad(branchId) {
    if (!running || currentMode === 'blitz' || !activePad || !activePad.building) return false;
    const b = activePad.building;
    if (b.level >= 3) return false;
    const cfg = BUILDINGS[b.type];
    const nextLv = cfg.levels[b.level];
    if (state.wood < nextLv.wood || state.crystal < nextLv.crystal) {
      spawnPopup(activePad.pad.x, activePad.pad.y - 34, '升级资源不足!', '#FB7185', 1);
      safeSfx('error', { volume: 0.45 });
      return false;
    }

    state.wood -= nextLv.wood;
    state.crystal -= nextLv.crystal;
    b.investedWood = (b.investedWood || 0) + nextLv.wood;
    b.investedCrystal = (b.investedCrystal || 0) + nextLv.crystal;
    b.level += 1;

    const thornStack = getPerkStack('thorn_wall');
    const hpBonus = b.type === 'wall' ? 1 + 0.25 * thornStack : 1;
    b.maxHp = Math.round(nextLv.hp * hpBonus);
    b.hp = b.maxHp;
    if (b.type === 'turret' || b.type === 'frost') {
      b.maxEnergy = getTowerMaxEnergy();
      b.energy = b.maxEnergy;
    }
    applySquash(b, 0.78, 1.28);

    if (b.level === 3) {
      b.enchantWord = state.recentMasteredWord || state.bountyWord?.en || 'knight';
      if (cfg.branches) {
        const branchKeys = Object.keys(cfg.branches);
        const chosen = branchId && cfg.branches[branchId] ? branchId : branchKeys[0];
        b.branchId = chosen;
        b.branchName = cfg.branches[chosen]?.name || '';
      }
    }

    safeActionSfx('upgrade');
    safeSfx('support', { volume: 0.85, rate: 1.15 });
    spawnParticles(activePad.pad.x, activePad.pad.y, 18, ['#FFC312', '#38BDF8', '#84CC16'], 70, 220, 6);
    const label =
      b.level === 3
        ? b.branchName
          ? `✨ ${b.branchName}!`
          : `✨ Lv.3 ${b.enchantWord}!`
        : `⬆️ Lv.${b.level}!`;
    spawnPopup(activePad.pad.x, activePad.pad.y - 40, label, '#FFC312', 1.15);
    updateActivePad(true);
    emitStateChange(true);
    return true;
  }

  function repairActivePad() {
    if (!running || currentMode === 'blitz' || !activePad || !activePad.building) return false;
    const info = computePadInfo(activePad);
    if (!info?.repairCost) return false;
    if (state.wood < info.repairCost.wood || state.crystal < info.repairCost.crystal) {
      spawnPopup(activePad.pad.x, activePad.pad.y - 34, '修复资源不足!', '#FB7185', 1);
      safeSfx('error', { volume: 0.45 });
      return false;
    }

    state.wood -= info.repairCost.wood;
    state.crystal -= info.repairCost.crystal;
    activePad.building.hp = activePad.building.maxHp;
    applySquash(activePad.building, 0.86, 1.18);

    safeSfx('support', { volume: 0.65, rate: 1.25 });
    spawnParticles(activePad.pad.x, activePad.pad.y, 10, ['#84CC16', '#FFFFFF'], 50, 150, 5);
    spawnPopup(activePad.pad.x, activePad.pad.y - 34, '🛠️ 已修复!', '#84CC16', 1.05);
    updateActivePad(true);
    emitStateChange(true);
    return true;
  }

  function demolishActivePad() {
    if (!running || currentMode === 'blitz' || !activePad || !activePad.building) return false;
    const b = activePad.building;
    const cfg = BUILDINGS[b.type];
    const fallbackLv = cfg?.levels?.[b.level - 1] || { wood: 10, crystal: 0 };
    const investedWood = b.investedWood ?? fallbackLv.wood;
    const investedCrystal = b.investedCrystal ?? fallbackLv.crystal;
    const refundWood = Math.floor(investedWood * 0.7);
    const refundCrystal = Math.floor(investedCrystal * 0.7);

    state.wood += refundWood;
    state.crystal += refundCrystal;
    activePad.building = null;

    safeActionSfx('sell');
    spawnParticles(activePad.pad.x, activePad.pad.y, 18, ['#FACC15', '#F97316', '#FFFFFF'], 70, 210, 5.5);
    spawnPopup(
      activePad.pad.x,
      activePad.pad.y - 38,
      `♻️ 拆除 +${refundWood}木${refundCrystal > 0 ? ` +${refundCrystal}晶` : ''}`,
      '#FACC15',
      1.15,
    );
    updateActivePad(true);
    emitStateChange(true);
    return true;
  }

  function smartInteractActivePad() {
    if (!activePad || currentMode === 'blitz') return false;
    if (!activePad.building) {
      return buildAtActivePad(activePad.pad.hintType || 'turret');
    }
    const b = activePad.building;
    if (b.hp < b.maxHp * 0.7 || b.level >= 3) {
      if (repairActivePad()) return true;
    }
    if (b.level < 3 && upgradeActivePad()) return true;
    return repairActivePad();
  }

  // ---------- 9. 夜晚刷怪、Boss 与 3 模式昼夜流转 ----------
  function spawnEnemy(type, xOverride, yOverride) {
    const arch = ENEMY_ARCHETYPES[type] || ENEMY_ARCHETYPES.slime;
    let sx = xOverride;
    let sy = yOverride;
    if (typeof sx !== 'number' || typeof sy !== 'number') {
      const m = WORLD_CONFIG.coastMargin + 26;
      const edge = Math.floor(Math.random() * 4);
      if (edge === 0) {
        sx = randRange(m + 200, WORLD_CONFIG.width - m - 200);
        sy = m;
      } else if (edge === 1) {
        sx = randRange(m + 200, WORLD_CONFIG.width - m - 200);
        sy = WORLD_CONFIG.height - m;
      } else if (edge === 2) {
        sx = m;
        sy = randRange(m + 140, WORLD_CONFIG.height - m - 140);
      } else {
        sx = WORLD_CONFIG.width - m;
        sy = randRange(m + 140, WORLD_CONFIG.height - m - 140);
      }
    }

    const waveScale =
      currentMode === 'endless'
        ? 1 + 0.34 * (state.wave - 1) + 0.055 * (state.wave - 1) * (state.wave - 1)
        : 1 + (state.day - 1) * 0.16;
    const blitzMult = currentMode === 'blitz' ? 0.55 : 1;
    const hpMult = (currentDiff.enemyHpMult || 1) * waveScale * blitzMult;
    const dmgMult =
      (currentDiff.enemyDmgMult || 1) *
      (currentMode === 'endless' ? 1 + (state.wave - 1) * 0.12 : 1);
    const maxHp = Math.max(12, Math.round(arch.hp * hpMult));

    enemies.push({
      id: nextEntityId++,
      type: arch.id,
      name: arch.name,
      x: sx,
      y: sy,
      vx: 0,
      vy: 0,
      facingLeft: sx >= base.x,
      radius: arch.radius,
      hp: maxHp,
      maxHp,
      speed: currentMode === 'blitz' ? arch.speed * 1.15 : arch.speed,
      dmg: Math.round(arch.dmg * dmgMult),
      attackRate: arch.attackRate,
      attackCooldown: randRange(0.2, 0.7),
      range: arch.range,
      woodDrop: arch.woodDrop,
      crystalDrop: arch.crystalDrop,
      shieldBroken: false,
      hitTimer: 0,
      flashTimer: 0,
      slowTimer: 0,
      slowFactor: 0,
      freezeTimer: 0,
      animTime: randRange(0, 3),
      slamTimer: 4.5,
      slamCharge: 0,
      summonTimer: 6.5,
      squashX: 1,
      squashY: 1,
      tilt: 0,
    });
  }

  function enterNightPhase() {
    autoCollectAllLoot();
    dayTargets = [];
    wordCrates = [];
    lockedTarget = null;
    state.phase = 'night';
    state.phaseTimer = currentMode === 'endless' ? 28 : currentDiff.nightSec;
    waveCtrl.spawnTimer = 0.6;
    const waveIdx = currentMode === 'endless' ? state.wave : state.day;
    waveCtrl.spawnInterval = Math.max(0.65, 2.15 - (waveIdx - 1) * 0.25);
    waveCtrl.spawnedCount = 0;
    waveCtrl.bossSpawned = false;
    waveCtrl.bossDefeated = false;
    waveCtrl.crateTimer = 4.5 * Math.pow(0.7, getPerkStack('lucky_crate'));

    for (const slot of pads) {
      if (slot.building) {
        slot.building.hp = Math.min(slot.building.maxHp, slot.building.hp + Math.round(slot.building.maxHp * 0.2));
      }
    }

    const isBossWave =
      (currentMode === 'classic' && state.day === 3) ||
      (currentMode === 'endless' && state.wave % 3 === 0);

    safeActionSfx('night_horn');
    try {
      audio?.setBgmPhase?.(isBossWave ? 'boss' : 'night');
    } catch {
      // ignore
    }

    callbacks.onPhaseBanner?.({
      day: state.day,
      wave: state.wave,
      mode: currentMode,
      phase: 'night',
      title: isBossWave
        ? currentMode === 'endless'
          ? `第 ${state.wave} 波 · 强化大魔王降临！`
          : '第 3 夜 · 墨水大魔王来袭！'
        : currentMode === 'endless'
          ? `第 ${state.wave} 波 · 无尽怪潮来袭！`
          : `第 ${state.day} 夜 · 守护小鱼基地！`,
      subtitle: isBossWave ? '击破大魔王并打爆空投金宝箱！' : '防御塔已自动点亮，打爆单词金宝箱有惊喜！',
    });
    emitStateChange(true);
  }

  function enterDayPhase(dayNum, { triggerPerks = false } = {}) {
    state.day = dayNum;
    state.wave = dayNum;
    state.phase = 'day';
    state.dayWordsCorrect = 0;
    state.phaseTimer = currentMode === 'endless' ? 18 : currentDiff.daySec;
    enemies = [];
    wordCrates = [];
    projectiles = projectiles.filter((p) => p.fromHero);

    // 守夜成功时，完好风车额外产金奖励
    let windmillWood = 0;
    let windmillCrystal = 0;
    const ocBonus = 1 + 0.25 * getPerkStack('tower_overclock');
    for (const slot of pads) {
      const b = slot.building;
      if (b && b.type === 'windmill') {
        const lv = BUILDINGS.windmill.levels[b.level - 1];
        windmillWood += Math.round((lv.incomeWood || 8) * ocBonus);
        windmillCrystal += Math.round((lv.incomeCrystal || 6) * ocBonus);
      }
    }
    if (windmillWood > 0 || windmillCrystal > 0) {
      state.wood += windmillWood;
      state.crystal += windmillCrystal;
      safeActionSfx('windmill');
      spawnPopup(base.x, base.y - 105, `🎡 风车分红 +${windmillWood}木 +${windmillCrystal}晶`, '#84CC16', 1.2);
    }

    if (!hero.isDead) {
      hero.hp = Math.min(hero.maxHp, hero.hp + 25);
    } else {
      hero.isDead = false;
      hero.respawnTimer = 0;
      hero.hp = hero.maxHp;
    }

    spawnDayTargetsForBounty();
    safeActionSfx('day_chime');
    try {
      audio?.setBgmPhase?.('day');
    } catch {
      // ignore
    }
    callbacks.onPhaseBanner?.({
      day: state.day,
      wave: state.wave,
      mode: currentMode,
      phase: 'day',
      title: currentMode === 'endless' ? `第 ${state.wave} 波整备 · 18s` : `第 ${state.day} 天 · 阳光收集时刻`,
      subtitle: '砍对悬赏单词树/矿石攒资源，建造风车或升级炮塔！',
    });
    emitStateChange(true);

    if (triggerPerks) {
      triggerPerkChoice('night_clear');
    }
  }

  function finishGame(victory) {
    state.phase = victory ? 'victory' : 'defeat';
    running = false;
    paused = false;
    safeSfx(victory ? 'success' : 'failure', { volume: 0.85 });
    try {
      audio?.setBgmPhase?.('day');
    } catch {
      // ignore
    }
    callbacks.onGameOver?.({
      victory,
      mode: currentMode,
      weaponId: currentWeaponId,
      day: state.day,
      waveReached: state.wave,
      blitzScore: state.blitzScore,
      kills: state.kills,
      wordsLearnedCount: state.wordsLearnedCount,
      maxCombo: state.maxCombo,
      buildingsBuilt: state.buildingsBuilt,
      baseHp: Math.max(0, Math.round(base.hp)),
    });
    emitStateChange(true);
  }

  // ---------- 10. 4 把差异化主角武器、连击暴击、翻滚新星 / 彩虹大招 ----------
  function findAutoAimTarget() {
    const weapon = getWeaponConfig();
    const maxR = Math.max(WORLD_CONFIG.heroRange, weapon.range || 320);
    const maxD2 = maxR * maxR;
    let best = null;
    let bestD2 = maxD2;

    if (state.phase === 'day' || state.phase === 'blitz') {
      for (const t of dayTargets) {
        if (t.hp <= 0 || t.stunTimer > 0) continue;
        const d2 = dist2(hero.x, hero.y, t.x, t.y);
        if (d2 <= bestD2) {
          bestD2 = d2;
          best = t;
        }
      }
      if (!best && state.phase === 'blitz') {
        for (const e of enemies) {
          if (e.hp <= 0) continue;
          const d2 = dist2(hero.x, hero.y, e.x, e.y);
          if (d2 <= bestD2) {
            bestD2 = d2;
            best = e;
          }
        }
      }
    } else if (state.phase === 'night') {
      for (const e of enemies) {
        if (e.hp <= 0) continue;
        const d2 = dist2(hero.x, hero.y, e.x, e.y);
        if (d2 <= bestD2) {
          bestD2 = d2;
          best = e;
        }
      }
      if (!best) {
        for (const c of wordCrates) {
          if (c.hp <= 0 || c.stunTimer > 0) continue;
          const d2 = dist2(hero.x, hero.y, c.x, c.y);
          if (d2 <= bestD2) {
            bestD2 = d2;
            best = c;
          }
        }
      }
    }
    return best;
  }

  function rollHeroDamage(baseDmg) {
    const critChance = 0.2 * getPerkStack('word_crit');
    const isCrit = critChance > 0 && Math.random() < critChance;
    return {
      dmg: isCrit ? Math.round(baseDmg * 1.75) : Math.round(baseDmg),
      isCrit,
    };
  }

  function applyHitToGenericEntity(ent, dmg, isCrit = false, opts = {}) {
    if (!ent) return;
    if (wordCrates.includes(ent)) {
      damageWordCrate(ent, dmg);
    } else if (dayTargets.includes(ent)) {
      damageDayTarget(ent, dmg);
    } else if (enemies.includes(ent)) {
      damageEnemy(ent, dmg, isCrit, opts);
    }
  }

  function triggerChainLightningFrom(originX, originY, hitFirstEntity, jumpCount, chainDmg, color = '#38BDF8', opts = {}) {
    if (jumpCount <= 0) return;
    const pool = [
      ...enemies.filter((e) => e.hp > 0 && e !== hitFirstEntity),
      ...(wordCrates.length > 0 ? wordCrates.filter((c) => c.hp > 0 && c !== hitFirstEntity && c.isCorrect) : []),
    ];
    let curX = originX;
    let curY = originY;
    const visited = new Set([hitFirstEntity]);

    for (let j = 0; j < jumpCount; j++) {
      let next = null;
      let bestD2 = 250 * 250;
      for (const cand of pool) {
        if (visited.has(cand) || cand.hp <= 0) continue;
        const d2 = dist2(curX, curY, cand.x, cand.y);
        if (d2 <= bestD2) {
          bestD2 = d2;
          next = cand;
        }
      }
      if (!next) break;
      visited.add(next);
      lightningArcs.push({
        x1: curX,
        y1: curY - 6,
        x2: next.x,
        y2: next.y - 6,
        color,
        impactRing: true,
        life: 0.18,
        maxLife: 0.18,
      });
      applyHitToGenericEntity(next, chainDmg, false, opts);
      if (enemies.includes(next) && next.slowTimer > 0) {
        // 蓝黄超导爆破
        shockwaves.push({
          x: next.x,
          y: next.y,
          radius: 14,
          maxRadius: 92,
          color: 'superconduct',
          life: 0.28,
          maxLife: 0.28,
        });
        const snap = [...enemies];
        for (const o of snap) {
          if (dist2(next.x, next.y, o.x, o.y) <= (92 + o.radius) * (92 + o.radius)) {
            damageEnemy(o, Math.round(chainDmg * 0.6), true, opts);
          }
        }
      }
      curX = next.x;
      curY = next.y;
    }
  }

  function fireHeroAttack() {
    if (hero.isDead || hero.fireTimer > 0 || hero.reloadTimer > 0) return;
    if (hero.ammo <= 0 && hero.overloadTimer <= 0) {
      startHeroReload();
      return;
    }

    const weapon = getWeaponConfig();
    const rapidStack = getPerkStack('rapid_fire');
    const multishotStack = getPerkStack('multishot');
    const homingStack = getPerkStack('homing');
    const overloadFireMult = hero.overloadTimer > 0 ? 1.35 : 1;

    hero.fireTimer = weapon.fireInterval / ((1 + 0.25 * rapidStack) * overloadFireMult);
    hero.actionTimer = 0.22;
    hero.weaponRecoil = 1;
    applySquash(hero, 1.18, 0.84, hero.facing * 0.08);

    const target = findAutoAimTarget();
    lockedTarget = target;
    let angle = hero.aimAngle;
    if (target) {
      angle = Math.atan2(target.y - hero.y, target.x - hero.x);
      hero.facing = target.x >= hero.x ? 1 : -1;
      hero.aimAngle = angle;
    }

    const muzzleX = hero.x + Math.cos(angle) * 26;
    const muzzleY = hero.y + Math.sin(angle) * 26 - 5;
    const totalShots = 1 + multishotStack;
    const multishotDmgMult = multishotStack > 0 ? 1 / (1 + 0.22 * multishotStack) : 1;
    const scaledBaseDmg = weapon.dmg * multishotDmgMult;
    const spreadStep = 0.16;

    if (currentWeaponId === 'lightning') {
      // 连锁闪电笔：笔尖直劈高亮分叉锯齿闪电链 + 落雷光环
      safeActionSfx('lightning');
      const baseChains = 2 + getPerkStack('chain_bolt') * 2;
      const candidateTargets = [];
      if (target) candidateTargets.push(target);
      else {
        lightningArcs.push({
          x1: muzzleX,
          y1: muzzleY,
          x2: muzzleX + Math.cos(angle) * weapon.range * 0.75,
          y2: muzzleY + Math.sin(angle) * weapon.range * 0.75,
          color: weapon.color,
          impactRing: true,
          life: 0.17,
          maxLife: 0.17,
        });
      }

      if (totalShots > 1) {
        const extras = [...enemies, ...dayTargets, ...wordCrates]
          .filter((x) => x && x.hp > 0 && x !== target && (x.stunTimer || 0) <= 0)
          .filter((x) => dist2(hero.x, hero.y, x.x, x.y) <= weapon.range * weapon.range)
          .slice(0, totalShots - 1);
        candidateTargets.push(...extras);
      }

      for (const mainT of candidateTargets) {
        const { dmg, isCrit } = rollHeroDamage(scaledBaseDmg);
        lightningArcs.push({
          x1: muzzleX,
          y1: muzzleY,
          x2: mainT.x,
          y2: mainT.y - 6,
          color: '#38BDF8',
          impactRing: true,
          life: 0.2,
          maxLife: 0.2,
        });
        applyHitToGenericEntity(mainT, dmg, isCrit, { fromHero: true });
        if (enemies.includes(mainT) && (mainT.slowTimer > 0 || mainT.freezeTimer > 0)) {
          shockwaves.push({
            x: mainT.x,
            y: mainT.y,
            radius: 16,
            maxRadius: 98,
            color: 'superconduct',
            life: 0.3,
            maxLife: 0.3,
          });
          spawnPopup(mainT.x, mainT.y - 42, '⚡ 超导爆破!', '#FACC15', 1.05);
          for (const o of [...enemies]) {
            if (dist2(mainT.x, mainT.y, o.x, o.y) <= (98 + o.radius) * (98 + o.radius)) {
              damageEnemy(o, Math.round(dmg * 0.65), true, { fromHero: true });
            }
          }
        }
        triggerChainLightningFrom(mainT.x, mainT.y, mainT, baseChains, Math.round(dmg * 0.7), '#FACC15', { fromHero: true });
      }
    } else if (currentWeaponId === 'boomerang') {
      // 回旋彩墨镖：去程+回程穿透所有目标
      safeActionSfx('boomerang');
      for (let i = 0; i < totalShots; i++) {
        const offset = (i - (totalShots - 1) / 2) * spreadStep;
        const a = angle + offset;
        const { dmg, isCrit } = rollHeroDamage(scaledBaseDmg);
        projectiles.push({
          id: nextEntityId++,
          fromHero: true,
          kind: 'boomerang',
          x: muzzleX,
          y: muzzleY,
          vx: Math.cos(a) * weapon.speed,
          vy: Math.sin(a) * weapon.speed,
          speed: weapon.speed,
          maxDist: weapon.range,
          traveled: 0,
          returning: false,
          spinAngle: 0,
          hitOutIds: new Set(),
          hitBackIds: new Set(),
          radius: 16,
          dmg,
          isCrit,
          homing: homingStack > 0 ? homingStack : 0,
          splash: 0,
          color: weapon.color,
          life: 2.2,
          trail: [],
        });
      }
    } else if (currentWeaponId === 'frost_wand') {
      // 寒冰星辰杖：六角冰晶旋转法球 + 冰霜裂纹环减速
      safeActionSfx('frost');
      for (let i = 0; i < totalShots; i++) {
        const offset = (i - (totalShots - 1) / 2) * spreadStep;
        const a = angle + offset;
        const { dmg, isCrit } = rollHeroDamage(scaledBaseDmg);
        projectiles.push({
          id: nextEntityId++,
          fromHero: true,
          kind: 'frost_orb',
          x: muzzleX,
          y: muzzleY,
          vx: Math.cos(a) * weapon.speed,
          vy: Math.sin(a) * weapon.speed,
          speed: weapon.speed,
          spinAngle: 0,
          radius: 13,
          dmg,
          isCrit,
          homing: homingStack > 0 ? homingStack : 0,
          splash: 95,
          slowAmt: 0.45,
          slowDur: 2.4,
          color: '#38BDF8',
          life: 0.72,
          trail: [],
        });
      }
    } else {
      // 默认 blaster：枪口迸发青橙水花小弧光 + 高速彩墨球
      try {
        if (typeof audio?.playBubbleLaunch === 'function') {
          audio.playBubbleLaunch('classic');
        } else {
          safeActionSfx('shoot');
        }
      } catch {
        safeActionSfx('shoot');
      }
      slashArcs.push({
        kind: 'muzzle',
        x: muzzleX,
        y: muzzleY,
        angle,
        radius: 26,
        life: 0.11,
        maxLife: 0.11,
      });
      spawnParticles(muzzleX, muzzleY, 5, ['#38BDF8', '#F97316', '#FFFFFF'], 90, 210, 3.2);
      const color = INK_PALETTE[(state.combo + Math.floor(worldTime * 8)) % INK_PALETTE.length];
      for (let i = 0; i < totalShots; i++) {
        const offset = (i - (totalShots - 1) / 2) * spreadStep;
        const a = angle + offset;
        const { dmg, isCrit } = rollHeroDamage(scaledBaseDmg);
        projectiles.push({
          id: nextEntityId++,
          fromHero: true,
          kind: 'ink_bubble',
          x: muzzleX,
          y: muzzleY,
          vx: Math.cos(a) * weapon.speed,
          vy: Math.sin(a) * weapon.speed,
          speed: weapon.speed,
          radius: isCrit ? 11 : 9,
          dmg,
          isCrit,
          homing: homingStack > 0 ? homingStack : 0,
          splash: 0,
          color: isCrit ? '#FACC15' : color,
          life: 0.62,
          trail: [],
        });
      }
    }

    // 消耗弹药（词能狂热状态无限弹药）
    if (hero.overloadTimer <= 0) {
      hero.ammo = Math.max(0, hero.ammo - 1);
      if (hero.ammo <= 0) {
        startHeroReload();
      }
    }

    // 近距离 <= 95px 挥出亮青月牙斩击波（近战补刀兜底）
    let slashed = false;
    if (state.phase === 'day' || state.phase === 'blitz') {
      for (const t of dayTargets) {
        if (t.hp <= 0 || t.stunTimer > 0) continue;
        if (dist2(hero.x, hero.y, t.x, t.y) <= 95 * 95) {
          slashed = true;
          damageDayTarget(t, 18);
          break;
        }
      }
      if (state.phase === 'blitz') {
        for (const e of [...enemies]) {
          if (e.hp <= 0) continue;
          if (dist2(hero.x, hero.y, e.x, e.y) <= (95 + e.radius) * (95 + e.radius)) {
            slashed = true;
            damageEnemy(e, 18, true, { fromHero: true });
          }
        }
      }
    } else if (state.phase === 'night') {
      for (const e of [...enemies]) {
        if (e.hp <= 0) continue;
        if (dist2(hero.x, hero.y, e.x, e.y) <= (95 + e.radius) * (95 + e.radius)) {
          slashed = true;
          damageEnemy(e, 18, true, { fromHero: true });
        }
      }
      if (!slashed) {
        for (const c of [...wordCrates]) {
          if (c.hp <= 0 || c.stunTimer > 0) continue;
          if (dist2(hero.x, hero.y, c.x, c.y) <= 95 * 95) {
            slashed = true;
            damageWordCrate(c, 18);
            break;
          }
        }
      }
    }

    if (slashed) {
      slashArcs.push({
        x: hero.x,
        y: hero.y - 4,
        angle,
        radius: 86,
        life: 0.18,
        maxLife: 0.18,
      });
      hitstopTimer = Math.max(hitstopTimer, 0.018);
    }
  }

  function triggerDashNovaBurst(x, y) {
    const stack = getPerkStack('dash_nova');
    if (stack <= 0) return;
    const novaR = 130 + 30 * stack;
    const novaDmg = 34 * stack;
    shockwaves.push({
      x,
      y,
      radius: 18,
      maxRadius: novaR,
      color: 'rainbow',
      life: 0.34,
      maxLife: 0.34,
    });
    spawnParticles(x, y, 16, ['#06B6D4', '#38BDF8', '#FFC312'], 80, 240, 5);
    for (const e of [...enemies]) {
      if (dist2(x, y, e.x, e.y) <= (novaR + e.radius) * (novaR + e.radius)) {
        damageEnemy(e, novaDmg, true, { fromHero: true });
      }
    }
  }

  function triggerRollOrUlt() {
    if (!running || hero.isDead || state.phase === 'victory' || state.phase === 'defeat') return false;

    if (state.ultCharge >= 100) {
      state.ultCharge = 0;
      hero.hp = Math.min(hero.maxHp, hero.hp + 15);
      hero.invulnTimer = Math.max(hero.invulnTimer, 0.85);
      hero.actionTimer = 0.35;
      applySquash(hero, 0.78, 1.28);

      shockwaves.push({
        x: hero.x,
        y: hero.y,
        radius: 24,
        maxRadius: 520,
        color: 'rainbow',
        life: 0.45,
        maxLife: 0.45,
      });

      addShake(11);
      safeActionSfx('ult');
      safeSfx('success', { volume: 0.85, rate: 1.1 });
      spawnParticles(hero.x, hero.y, 32, INK_PALETTE, 120, 380, 7);
      spawnPopup(hero.x, hero.y - 50, '🌈 彩虹潮汐! +15 HP', '#FFC312', 1.3);

      if (state.phase === 'night' || state.phase === 'blitz') {
        const snapshot = [...enemies];
        for (const e of snapshot) {
          const d = Math.hypot(e.x - hero.x, e.y - hero.y);
          if (d <= 520) {
            const dmg = e.type === 'boss' ? 160 : 120;
            damageEnemy(e, dmg, true, { fromHero: true });
            if (e.hp > 0 && e.type !== 'boss') {
              const push = clampToIsland(
                e.x + ((e.x - hero.x) / (d || 1)) * 70,
                e.y + ((e.y - hero.y) / (d || 1)) * 70,
                e.radius,
              );
              e.x = push.x;
              e.y = push.y;
            }
          }
        }
      }
      if (state.phase === 'day' || state.phase === 'blitz') {
        const correct = dayTargets.find((t) => t.isCorrect && dist2(hero.x, hero.y, t.x, t.y) <= 520 * 520);
        if (correct) damageDayTarget(correct, 999);
      } else if (state.phase === 'night') {
        const correctCrate = wordCrates.find((c) => c.isCorrect && dist2(hero.x, hero.y, c.x, c.y) <= 520 * 520);
        if (correctCrate) damageWordCrate(correctCrate, 999);
      }
      emitStateChange(true);
      return true;
    }

    if (hero.rollCooldown <= 0 && hero.rollTimer <= 0) {
      const snap = input?.getSnapshot ? input.getSnapshot(false) : { moveX: 0, moveY: 0 };
      let rx = snap.moveX || 0;
      let ry = snap.moveY || 0;
      const len = Math.hypot(rx, ry);
      if (len > 0.1) {
        rx /= len;
        ry /= len;
      } else {
        rx = Math.cos(hero.aimAngle);
        ry = Math.sin(hero.aimAngle);
      }
      hero.rollDirX = rx;
      hero.rollDirY = ry;
      hero.rollTimer = WORLD_CONFIG.heroRollDuration;
      hero.invulnTimer = WORLD_CONFIG.heroRollDuration;
      hero.rollCooldown = WORLD_CONFIG.heroRollCooldown;
      hero.actionTimer = WORLD_CONFIG.heroRollDuration;
      if (Math.abs(rx) > 0.1) hero.facing = rx >= 0 ? 1 : -1;
      applySquash(hero, 1.24, 0.78, hero.facing * 0.18);

      triggerDashNovaBurst(hero.x, hero.y);

      safeActionSfx('dash');
      spawnParticles(hero.x, hero.y + 8, 8, ['#BAE6FD', '#FFFFFF'], 40, 130, 4);
      emitStateChange(true);
      return true;
    }
    return false;
  }

  // ---------- 11. 伤害结算（怪物/主角/建筑/基地） ----------
  function damageEnemy(e, dmg, isBig = false, opts = {}) {
    if (!e || e.hp <= 0) return;

    let finalDmg = dmg;
    if (e.type === 'shield_brute' && !e.shieldBroken && opts.fromTower) {
      const mult = ENEMY_ARCHETYPES.shield_brute?.towerDmgMult ?? 0.22;
      finalDmg = Math.max(1, Math.round(finalDmg * mult));
    }
    if (opts.fromHero && (e.type === 'shield_brute' || e.type === 'boss')) {
      const sbStack = getPerkStack('shield_breaker');
      if (sbStack > 0) {
        finalDmg = Math.round(finalDmg * (1 + 0.45 * sbStack));
      }
    }

    // 碎冰爆破词条：击中处于减速/冰冻的敌怪触发溅射
    const shatterStack = opts.fromShatter ? 0 : getPerkStack('shatter');
    const wasSlowed = e.slowTimer > 0 || e.freezeTimer > 0;

    e.hp -= finalDmg;
    e.hitTimer = 0.24;
    e.flashTimer = 0.1;
    applySquash(e, 0.8, 1.24, randRange(-0.14, 0.14));
    spawnParticles(e.x, e.y - 6, isBig ? 10 : 6, ['#38BDF8', '#FFC312', '#FB7185'], 60, 190, 4.5);
    spawnPopup(
      e.x + randRange(-12, 12),
      e.y - e.radius - 10,
      isBig ? `💥-${Math.round(finalDmg)}` : `-${Math.round(finalDmg)}`,
      isBig ? '#FFC312' : '#FFFFFF',
      isBig ? 1.15 : 0.95,
    );
    safeSfx('impact', { volume: 0.45, rate: randRange(0.92, 1.15) });

    if (shatterStack > 0 && wasSlowed) {
      const shatterR = 85 + 20 * shatterStack;
      const shatterDmg = Math.round(finalDmg * 0.6 * shatterStack);
      shockwaves.push({
        x: e.x,
        y: e.y,
        radius: 14,
        maxRadius: shatterR,
        color: '#38BDF8',
        life: 0.26,
        maxLife: 0.26,
      });
      spawnParticles(e.x, e.y, 10, ['#BAE6FD', '#38BDF8', '#FFFFFF'], 70, 200, 4.5);
      for (const other of [...enemies]) {
        if (other !== e && other.hp > 0 && dist2(e.x, e.y, other.x, other.y) <= (shatterR + other.radius) * (shatterR + other.radius)) {
          damageEnemy(other, shatterDmg, false, {
            fromShatter: true,
            fromHero: opts.fromHero,
            fromTower: opts.fromTower,
          });
        }
      }
    }

    if (e.hp <= 0) {
      const idx = enemies.indexOf(e);
      if (idx !== -1) enemies.splice(idx, 1);

      state.kills += 1;
      state.ultCharge = Math.min(100, state.ultCharge + (e.type === 'boss' ? 40 : 10));

      if (currentMode === 'blitz') {
        state.blitzScore += 25 + state.combo * 5;
      } else {
        const woodDrop = e.woodDrop || 3;
        const crystalDrop = e.crystalDrop || 2;
        spawnLootBurst(e.x, e.y, woodDrop, crystalDrop);
      }

      // 战意续航词条：每连击消灭 6 怪回血
      const vampStack = getPerkStack('vamp_combo');
      if (vampStack > 0) {
        state.vampKillCounter += 1;
        if (state.vampKillCounter >= 6) {
          state.vampKillCounter = 0;
          if (!hero.isDead) hero.hp = Math.min(hero.maxHp, hero.hp + 8 * vampStack);
          base.hp = Math.min(base.maxHp, base.hp + 15 * vampStack);
          spawnPopup(hero.x, hero.y - 68, `💖 战意续航 +${8 * vampStack}HP`, '#F43F5E', 1);
        }
      }

      spawnParticles(e.x, e.y, e.type === 'boss' ? 38 : 16, INK_PALETTE, 80, 280, e.type === 'boss' ? 8 : 5.5);
      addShake(e.type === 'boss' ? 14 : 4);
      if (isBig) hitstopTimer = Math.max(hitstopTimer, 0.02);

      if (e.type === 'boss') {
        const otherBossAlive = enemies.some((other) => other.type === 'boss' && other.hp > 0);
        if (!otherBossAlive) {
          waveCtrl.bossDefeated = true;
        }
        spawnPopup(e.x, e.y - 50, '🎉 击败墨水大魔王!', '#FFC312', 1.4);
      }
      if (
        currentMode === 'classic' &&
        state.day >= WORLD_CONFIG.totalDays &&
        state.phase === 'night' &&
        waveCtrl.bossSpawned &&
        waveCtrl.bossDefeated &&
        enemies.length === 0
      ) {
        finishGame(true);
        return;
      }
      emitStateChange(true);
    }
  }

  function damageHero(dmg) {
    if (hero.isDead || hero.invulnTimer > 0) return;
    hero.hp = Math.max(0, hero.hp - dmg);
    hero.flashTimer = 0.2;
    hero.invulnTimer = 0.35;
    applySquash(hero, 0.8, 1.24, -hero.facing * 0.14);
    addShake(5);
    safeSfx('hurt', { volume: 0.65 });
    spawnPopup(hero.x, hero.y - 40, `-${Math.round(dmg)}`, '#EF4444', 1.05);

    if (hero.hp <= 0) {
      hero.isDead = true;
      hero.respawnTimer = WORLD_CONFIG.heroRespawnSec;
      hero.x = base.x;
      hero.y = base.y + 96;
      spawnParticles(hero.x, hero.y, 16, ['#38BDF8', '#FFFFFF', '#FFC312'], 60, 180, 5);
      spawnPopup(hero.x, hero.y - 50, '回泉水复活中...', '#38BDF8', 1.15);
    }
    emitStateChange(true);
  }

  function damageBuildingOrBase(target, dmg, attacker = null) {
    const thornStack = getPerkStack('thorn_wall');
    if (target === base) {
      base.hp = Math.max(0, base.hp - dmg);
      base.flashTimer = 0.14;
      applySquash(base, 0.9, 1.12);
      spawnParticles(base.x + randRange(-30, 30), base.y + randRange(-20, 20), 6, ['#FB7185', '#FDE047'], 50, 140, 4);
      if (thornStack > 0 && attacker && attacker.hp > 0) {
        damageEnemy(attacker, 16 * thornStack, false);
      }
      if (base.hp <= 0 && state.phase !== 'defeat' && state.phase !== 'victory') {
        // 无尽模式下基地被破结算 victory: true + waveReached，经典模式结算 defeat
        finishGame(currentMode === 'endless');
      }
      emitStateChange(true);
      return;
    }

    const slot = pads.find((p) => p.building === target);
    if (!slot) return;
    target.hp -= dmg;
    target.flashTimer = 0.12;
    applySquash(target, 0.84, 1.18);
    spawnParticles(slot.pad.x, slot.pad.y, 5, ['#FDBA74', '#94A3B8'], 40, 130, 4);

    if (thornStack > 0 && target.type === 'wall' && attacker && attacker.hp > 0) {
      damageEnemy(attacker, 16 * thornStack, false);
    }

    if (target.hp <= 0) {
      spawnParticles(slot.pad.x, slot.pad.y, 18, ['#F97316', '#CBD5E1', '#FFFFFF'], 70, 220, 6);
      spawnPopup(slot.pad.x, slot.pad.y - 30, '建筑损毁!', '#FB7185', 1.05);
      slot.building = null;
      updateActivePad(true);
      emitStateChange(true);
    }
  }

  // ---------- 12. 碰撞分离与帧更新 ----------
  function pushOutOfSolid(entityX, entityY, entityR, solidX, solidY, solidR) {
    const dx = entityX - solidX;
    const dy = entityY - solidY;
    const minDist = entityR + solidR;
    const d2 = dx * dx + dy * dy;
    if (d2 < minDist * minDist && d2 > 0.0001) {
      const d = Math.sqrt(d2);
      const push = minDist - d;
      return { x: entityX + (dx / d) * push, y: entityY + (dy / d) * push };
    }
    return { x: entityX, y: entityY };
  }

  function updateWindmillsAndTowers(dt, canAttackEnemies) {
    const ocStack = getPerkStack('tower_overclock');
    const overdriveMult = state.towerOverdriveTimer > 0 ? 2.0 : 1.0;
    const speedMult = (1 + 0.28 * ocStack) * overdriveMult;
    const rangeMult = 1 + 0.18 * ocStack;

    for (const slot of pads) {
      const b = slot.building;
      if (!b) continue;
      b.flashTimer = Math.max(0, b.flashTimer - dt);
      b.muzzleFlashTimer = Math.max(0, (b.muzzleFlashTimer || 0) - dt);
      b.recoil = Math.max(0, (b.recoil || 0) - dt * 5);
      decaySquash(b, dt);

      const cfg = BUILDINGS[b.type];
      const lv = cfg.levels[b.level - 1];

      if (b.type === 'windmill') {
        b.spinAngle = (b.spinAngle || 0) + dt * (2.2 + b.level * 0.55) * overdriveMult;
        b.cooldown -= dt * speedMult;
        if (b.cooldown <= 0) {
          b.cooldown = lv.rate || 10;
          const outBonus = 1 + 0.25 * ocStack;
          const wGain = Math.round((lv.incomeWood || 8) * outBonus);
          const cGain = Math.round((lv.incomeCrystal || 6) * outBonus);
          state.wood += wGain;
          state.crystal += cGain;
          applySquash(b, 1.16, 0.86);
          safeActionSfx('windmill');
          spawnParticles(slot.pad.x, slot.pad.y - 24, 10, ['#84CC16', '#FACC15', '#38BDF8'], 50, 140, 4);
          spawnPopup(slot.pad.x, slot.pad.y - 46, `+${wGain}木 +${cGain}晶`, '#84CC16', 1.05);
          emitStateChange(true);
        }
        continue;
      }

      if (b.type === 'frost') {
        b.spinAngle = (b.spinAngle || 0) + dt * 1.8 * overdriveMult;
      }

      if (b.type === 'wall' || !canAttackEnemies) continue;

      const towerMaxE = getTowerMaxEnergy();
      b.maxEnergy = towerMaxE;
      if (typeof b.energy !== 'number') b.energy = towerMaxE;
      const isDormant = b.energy < 20;
      const dormantRateMult = isDormant ? 0.3 : 1.0;

      const effRange = lv.range * rangeMult;
      b.cooldown -= dt * speedMult * dormantRateMult;

      // 哨塔实时旋转瞄准最近敌人
      let bestE = null;
      let bestD2 = effRange * effRange;
      for (const e of enemies) {
        const d2 = dist2(slot.pad.x, slot.pad.y, e.x, e.y);
        if (d2 <= bestD2) {
          bestD2 = d2;
          bestE = e;
        }
      }
      if (bestE && b.type === 'turret') {
        b.aimAngle = Math.atan2(bestE.y - (slot.pad.y - 16), bestE.x - slot.pad.x);
      }

      if (b.cooldown <= 0 && bestE) {
        b.cooldown = lv.rate;
        const energyCost = (lv.energyCost || 2.2) * Math.pow(0.75, getPerkStack('tower_battery'));
        b.energy = Math.max(0, b.energy - energyCost);
        applySquash(b, 1.16, 0.86);
        if (b.type === 'turret') {
          const ang = Math.atan2(bestE.y - (slot.pad.y - 16), bestE.x - slot.pad.x);
          b.aimAngle = ang;
          b.recoil = 1;
          b.muzzleFlashTimer = 0.09;

          if (b.level >= 3 && b.branchId === 'sniper') {
            // 穿透激光炮：直线贯穿整排怪
            const beamLen = effRange * 1.25;
            const ex = slot.pad.x + Math.cos(ang) * beamLen;
            const ey = slot.pad.y - 16 + Math.sin(ang) * beamLen;
            laserBeams.push({
              x1: slot.pad.x + Math.cos(ang) * 18,
              y1: slot.pad.y - 16 + Math.sin(ang) * 18,
              x2: ex,
              y2: ey,
              color: '#38BDF8',
              life: 0.16,
              maxLife: 0.16,
            });
            safeActionSfx('lightning');
            const sniperDmg = Math.round(lv.dmg * 2.1);
            const ux = Math.cos(ang);
            const uy = Math.sin(ang);
            for (const e of [...enemies]) {
              const rx = e.x - slot.pad.x;
              const ry = e.y - (slot.pad.y - 16);
              const proj = rx * ux + ry * uy;
              if (proj >= 0 && proj <= beamLen) {
                const perp = Math.abs(rx * -uy + ry * ux);
                if (perp <= e.radius + 16) {
                  damageEnemy(e, sniperDmg, true, { fromTower: true });
                }
              }
            }
          } else if (b.level >= 3 && b.branchId === 'spread') {
            // 三联散射炮：一次 3 发扇形弹
            [-0.22, 0, 0.22].forEach((offset) => {
              const a = ang + offset;
              projectiles.push({
                id: nextEntityId++,
                fromHero: false,
                fromBuilding: true,
                kind: 'turret_bolt',
                x: slot.pad.x + Math.cos(a) * 16,
                y: slot.pad.y - 18 + Math.sin(a) * 16,
                vx: Math.cos(a) * 720,
                vy: Math.sin(a) * 720,
                radius: 7,
                dmg: Math.round(lv.dmg * 0.78),
                splash: lv.splash,
                color: '#FACC15',
                life: 0.78,
                trail: [],
              });
            });
          } else {
            projectiles.push({
              id: nextEntityId++,
              fromHero: false,
              fromBuilding: true,
              kind: 'turret_bolt',
              x: slot.pad.x + Math.cos(ang) * 14,
              y: slot.pad.y - 18 + Math.sin(ang) * 14,
              vx: Math.cos(ang) * 700,
              vy: Math.sin(ang) * 700,
              radius: 7,
              dmg: lv.dmg,
              splash: lv.splash,
              color: b.level >= 3 ? '#FFC312' : '#0284C7',
              life: 0.75,
              trail: [],
            });
          }
        } else if (b.type === 'frost') {
          const isNova = b.level >= 3 && b.branchId === 'nova';
          const isStorm = b.level >= 3 && b.branchId === 'storm';
          const splashR = isNova ? Math.round(lv.splash * 1.45) : lv.splash;
          const slowAmt = isNova ? 0.72 : lv.slow;

          shockwaves.push({
            x: bestE.x,
            y: bestE.y,
            radius: 16,
            maxRadius: splashR,
            color: isStorm ? '#60A5FA' : '#38BDF8',
            life: 0.34,
            maxLife: 0.34,
          });
          const targets = [...enemies];
          for (const e of targets) {
            if (dist2(bestE.x, bestE.y, e.x, e.y) <= (splashR + e.radius) * (splashR + e.radius)) {
              e.slowTimer = isNova ? 3.0 : 2.4;
              e.slowFactor = slowAmt;
              if (isNova && e.type !== 'boss' && Math.random() < 0.35) {
                e.freezeTimer = Math.max(e.freezeTimer || 0, 1.2);
                spawnPopup(e.x, e.y - 36, '❄️ 冰冻!', '#BAE6FD', 0.9);
              }
              damageEnemy(e, lv.dmg, false, { fromTower: true });
            }
          }
          if (isStorm) {
            safeActionSfx('lightning');
            triggerChainLightningFrom(bestE.x, bestE.y, bestE, 3, Math.round(lv.dmg * 0.9), '#60A5FA', { fromTower: true });
          }
        }
      }
    }
  }

  function updateFishDrones(dt) {
    if (fishDrones.length === 0 || hero.isDead) return;
    for (let i = 0; i < fishDrones.length; i++) {
      const drone = fishDrones[i];
      const ang = worldTime * 2.5 + drone.angleOffset;
      const targetX = hero.x + Math.cos(ang) * 54;
      const targetY = hero.y - 8 + Math.sin(ang) * 42;
      drone.x += (targetX - drone.x) * Math.min(1, dt * 12);
      drone.y += (targetY - drone.y) * Math.min(1, dt * 12);
      decaySquash(drone, dt);
      drone.cooldown -= dt;

      if (drone.cooldown <= 0) {
        // 小鱼无人机智能索敌：优先敌怪，否则只打正确的单词目标/金宝箱，绝不误伤错误选项
        let best = null;
        let bestD2 = 340 * 340;
        for (const e of enemies) {
          if (e.hp <= 0) continue;
          const d2 = dist2(drone.x, drone.y, e.x, e.y);
          if (d2 <= bestD2) {
            bestD2 = d2;
            best = e;
          }
        }
        if (!best && (state.phase === 'day' || state.phase === 'blitz')) {
          for (const t of dayTargets) {
            if (!t.isCorrect || t.hp <= 0) continue;
            const d2 = dist2(drone.x, drone.y, t.x, t.y);
            if (d2 <= bestD2) {
              bestD2 = d2;
              best = t;
            }
          }
        } else if (!best && state.phase === 'night') {
          for (const c of wordCrates) {
            if (!c.isCorrect || c.hp <= 0) continue;
            const d2 = dist2(drone.x, drone.y, c.x, c.y);
            if (d2 <= bestD2) {
              bestD2 = d2;
              best = c;
            }
          }
        }

        if (best) {
          drone.cooldown = 0.72;
          applySquash(drone, 1.24, 0.8);
          const a = Math.atan2(best.y - drone.y, best.x - drone.x);
          projectiles.push({
            id: nextEntityId++,
            fromHero: true,
            kind: 'drone_bolt',
            x: drone.x,
            y: drone.y,
            vx: Math.cos(a) * 660,
            vy: Math.sin(a) * 660,
            speed: 660,
            radius: 6,
            dmg: 14,
            isCrit: false,
            homing: 1,
            splash: 0,
            color: '#F97316',
            life: 0.65,
            trail: [],
          });
        } else {
          drone.cooldown = 0.25;
        }
      }
    }
  }

  function update(dt) {
    worldTime += dt;
    nightAlpha += ((state.phase === 'night' ? 0.45 : 0) - nightAlpha) * Math.min(1, dt * 4);
    shakeMag = Math.max(0, shakeMag - dt * 28);
    state.towerOverdriveTimer = Math.max(0, state.towerOverdriveTimer - dt);

    if (hitstopTimer > 0) {
      hitstopTimer = Math.max(0, hitstopTimer - dt);
      return;
    }

    // 读取双端输入
    const snap = input?.getSnapshot ? input.getSnapshot(true) : { moveX: 0, moveY: 0 };
    if (snap.speakPressed) speakCurrentWord();
    if (currentMode !== 'blitz') {
      if (snap.quickBuildSlot === 1) buildAtActivePad('wall');
      else if (snap.quickBuildSlot === 2) buildAtActivePad('turret');
      else if (snap.quickBuildSlot === 3) buildAtActivePad('frost');
      else if (snap.quickBuildSlot === 4) buildAtActivePad('windmill');
      if (snap.demolishPressed) demolishActivePad();
      if (snap.altUpgradePressed) {
        if (activePad?.building && activePad.building.level === 2 && BUILDINGS[activePad.building.type]?.branches) {
          const keys = Object.keys(BUILDINGS[activePad.building.type].branches);
          upgradeActivePad(keys[1] || keys[0]);
        } else {
          upgradeActivePad();
        }
      }
      if (snap.buildPressed) smartInteractActivePad();
    }
    if (snap.rollPressed) triggerRollOrUlt();

    // 主角状态更新
    hero.fireTimer = Math.max(0, hero.fireTimer - dt);
    hero.actionTimer = Math.max(0, hero.actionTimer - dt);
    hero.weaponRecoil = Math.max(0, (hero.weaponRecoil || 0) - dt * 8);
    hero.overloadTimer = Math.max(0, hero.overloadTimer - dt);
    hero.rollCooldown = Math.max(0, hero.rollCooldown - dt);
    hero.invulnTimer = Math.max(0, hero.invulnTimer - dt);
    hero.flashTimer = Math.max(0, hero.flashTimer - dt);
    decaySquash(hero, dt);
    decaySquash(base, dt);

    if (!hero.isDead && hero.reloadTimer > 0) {
      hero.reloadTimer = Math.max(0, hero.reloadTimer - dt);
      if (hero.reloadTimer <= 0) {
        finishHeroReload(true);
      }
    }

    for (let i = hero.afterimages.length - 1; i >= 0; i--) {
      hero.afterimages[i].life -= dt;
      if (hero.afterimages[i].life <= 0) hero.afterimages.splice(i, 1);
    }

    const heroMoveSpeed = WORLD_CONFIG.heroSpeed * (1 + 0.1 * getPerkStack('rapid_fire'));

    if (hero.isDead) {
      hero.respawnTimer -= dt;
      if (hero.respawnTimer <= 0) {
        hero.isDead = false;
        hero.hp = hero.maxHp;
        hero.invulnTimer = 1.6;
        applySquash(hero, 0.78, 1.28);
        spawnParticles(hero.x, hero.y, 18, ['#84CC16', '#38BDF8', '#FFC312'], 70, 210, 5);
        spawnPopup(hero.x, hero.y - 45, '✨ 满血回归!', '#84CC16', 1.2);
      }
    } else {
      if (hero.rollTimer > 0) {
        hero.rollTimer = Math.max(0, hero.rollTimer - dt);
        hero.x += hero.rollDirX * WORLD_CONFIG.heroRollSpeed * dt;
        hero.y += hero.rollDirY * WORLD_CONFIG.heroRollSpeed * dt;
        hero.moving = true;
        hero.afterimages.push({ x: hero.x, y: hero.y, facing: hero.facing, life: 0.16, maxLife: 0.16 });
        const frostTrailStack = getPerkStack('frost_trail');
        if (frostTrailStack > 0 && frostTrails.length < 60) {
          frostTrails.push({
            x: hero.x,
            y: hero.y + 8,
            radius: 34 + 6 * frostTrailStack,
            slowAmt: 0.4 + 0.1 * frostTrailStack,
            life: 3.0,
            maxLife: 3.0,
          });
        }
        if (hero.rollTimer <= 0) {
          triggerDashNovaBurst(hero.x, hero.y);
        }
      } else {
        const moveMag = Math.hypot(snap.moveX, snap.moveY);
        if (moveMag > 0.04) {
          hero.x += snap.moveX * heroMoveSpeed * dt;
          hero.y += snap.moveY * heroMoveSpeed * dt;
          hero.moving = true;
          hero.animTime += dt * (4 + moveMag * 5);
          if (Math.abs(snap.moveX) > 0.08) hero.facing = snap.moveX >= 0 ? 1 : -1;
          hero.aimAngle = Math.atan2(snap.moveY, snap.moveX);

          // 跑动脚底小白尘
          hero.dustTimer -= dt;
          if (hero.dustTimer <= 0) {
            hero.dustTimer = 0.09;
            particles.push({
              x: hero.x + randRange(-8, 8),
              y: hero.y + 16,
              vx: -snap.moveX * 35 + randRange(-14, 14),
              vy: -randRange(10, 28),
              color: '#F8FAFC',
              radius: randRange(2.6, 4.2),
              life: 0.24,
              maxLife: 0.24,
            });
          }
        } else {
          hero.moving = false;
          hero.animTime += dt * 2;
        }
      }

      // 基地与建筑碰撞推离
      let pos = pushOutOfSolid(hero.x, hero.y, hero.radius, base.x, base.y, base.radius - 6);
      if (currentMode !== 'blitz') {
        for (const slot of pads) {
          if (slot.building) {
            const bRad = BUILDINGS[slot.building.type].radius - 6;
            pos = pushOutOfSolid(pos.x, pos.y, hero.radius, slot.pad.x, slot.pad.y, bRad);
          }
        }
      }
      const clamped = clampToIsland(pos.x, pos.y, hero.radius);
      hero.x = clamped.x;
      hero.y = clamped.y;

      lockedTarget = findAutoAimTarget();
      if (snap.firing) {
        fireHeroAttack();
      }
    }

    updateFishDrones(dt);
    updateActivePad(false);

    // 掉落物磁吸拾取（受全域磁吸词条加成）
    const magnetStack = getPerkStack('giant_magnet');
    const magnetR = 240 + magnetStack * 380;
    const magnetR2 = magnetR * magnetR;
    for (let i = lootDrops.length - 1; i >= 0; i--) {
      const d = lootDrops[i];
      d.bobPhase += dt * 5;
      d.vx *= Math.pow(0.06, dt);
      d.vy *= Math.pow(0.06, dt);
      d.x += d.vx * dt;
      d.y += d.vy * dt;

      const dd2 = dist2(d.x, d.y, hero.x, hero.y);
      if (!hero.isDead && dd2 <= magnetR2) {
        const dist = Math.sqrt(dd2) || 1;
        const pull = (560 + magnetStack * 220) * (1 - dist / (magnetR + 20) + 0.4);
        d.x += ((hero.x - d.x) / dist) * pull * dt;
        d.y += ((hero.y - d.y) / dist) * pull * dt;
        if (dist <= 30) {
          if (d.kind === 'wood') state.wood += d.value;
          else state.crystal += d.value;
          if (magnetStack > 0) {
            hero.hp = Math.min(hero.maxHp, hero.hp + 2 * magnetStack);
          }
          lootDrops.splice(i, 1);
          playPickupAudio();
          emitStateChange(true);
          continue;
        }
      }
      d.life -= dt;
      if (d.life <= 0) lootDrops.splice(i, 1);
    }

    // 白天 & 极速突袭单词靶更新
    if (state.phase === 'day' || state.phase === 'blitz') {
      state.phaseTimer = Math.max(0, state.phaseTimer - dt);
      for (const t of dayTargets) {
        t.flashTimer = Math.max(0, t.flashTimer - dt);
        t.wobbleTimer = Math.max(0, t.wobbleTimer - dt);
        decaySquash(t, dt);
        if (t.stunTimer > 0) {
          t.stunTimer -= dt;
          if (t.stunTimer <= 0) {
            const ang = randRange(0, Math.PI * 2);
            const cl = clampToIsland(t.anchorX + Math.cos(ang) * 90, t.anchorY + Math.sin(ang) * 90, 60);
            if (dist2(cl.x, cl.y, base.x, base.y) > 220 * 220) {
              t.x = cl.x;
              t.y = cl.y;
            }
          }
        } else if (t.kind === 'word_slime') {
          t.wanderAngle += dt * (t.wanderSpeed || 1.1);
          const rx = currentMode === 'blitz' ? 88 : 56;
          const ry = currentMode === 'blitz' ? 66 : 42;
          const nx = t.anchorX + Math.cos(t.wanderAngle) * rx;
          const ny = t.anchorY + Math.sin(t.wanderAngle * 1.3) * ry;
          t.facing = nx >= t.x ? -1 : 1;
          const cl = clampToIsland(nx, ny, 45);
          t.x = cl.x;
          t.y = cl.y;
        }
      }

      if (state.phase === 'day') {
        updateWindmillsAndTowers(dt, false);
        if (state.phaseTimer <= 0) {
          enterNightPhase();
        }
      } else if (state.phase === 'blitz') {
        // 极速突袭：周围不断刷出追击小史莱姆
        waveCtrl.spawnTimer -= dt;
        if (waveCtrl.spawnTimer <= 0 && enemies.length < 14) {
          waveCtrl.spawnTimer = 1.65;
          const ang = randRange(0, Math.PI * 2);
          const sp = clampToIsland(hero.x + Math.cos(ang) * 440, hero.y + Math.sin(ang) * 340, 35);
          spawnEnemy('slime', sp.x, sp.y);
        }
        if (state.phaseTimer <= 0) {
          finishGame(true);
          return;
        }
      }
    }

    // 夜晚塔防逻辑（classic & endless）
    if (state.phase === 'night') {
      state.phaseTimer = Math.max(0, state.phaseTimer - dt);

      // 夜间空投「单词金宝箱」（受空投召唤师 lucky_crate 加速）
      waveCtrl.crateTimer -= dt;
      if (waveCtrl.crateTimer <= 0 && wordCrates.length === 0) {
        waveCtrl.crateTimer = 11.0 * Math.pow(0.7, getPerkStack('lucky_crate'));
        spawnNightWordCrates();
      }
      for (const c of wordCrates) {
        c.flashTimer = Math.max(0, c.flashTimer - dt);
        c.stunTimer = Math.max(0, c.stunTimer - dt);
        c.bobPhase += dt * 4.5;
        decaySquash(c, dt);
      }

      const activeWave = currentMode === 'endless' ? state.wave : state.day;
      const shouldSpawnBoss =
        (currentMode === 'classic' && state.day === 3) ||
        (currentMode === 'endless' && state.wave % 3 === 0);
      const nightDuration = currentMode === 'endless' ? 28 : currentDiff.nightSec;

      if (shouldSpawnBoss && !waveCtrl.bossSpawned && state.phaseTimer <= nightDuration - 2.5) {
        waveCtrl.bossSpawned = true;
        const bossCount = currentMode === 'endless' && state.wave >= 6 && state.wave % 3 === 0 ? 2 : 1;
        if (bossCount === 1) {
          spawnEnemy('boss');
        } else {
          spawnEnemy('boss', WORLD_CONFIG.coastMargin + 60, base.y - 120);
          spawnEnemy('boss', WORLD_CONFIG.width - WORLD_CONFIG.coastMargin - 60, base.y + 120);
        }
        safeActionSfx('boss_roar');
        safeSfx('shield', { volume: 0.85, rate: 0.8 });
        addShake(9);
        spawnPopup(
          base.x,
          base.y - 120,
          bossCount > 1 ? '⚠️ 双重大魔王降临!' : '⚠️ 墨水大魔王登场!',
          '#EF4444',
          1.4,
        );
      }

      if (state.phaseTimer > 3.0) {
        waveCtrl.spawnTimer -= dt;
        if (waveCtrl.spawnTimer <= 0) {
          waveCtrl.spawnTimer = waveCtrl.spawnInterval;
          const batch = activeWave === 1 ? 1 : activeWave === 2 ? (waveCtrl.spawnedCount % 3 === 0 ? 2 : 1) : Math.min(4, 2 + Math.floor((activeWave - 3) / 2));
          for (let i = 0; i < batch; i++) {
            let type = 'slime';
            const r = Math.random();
            if (currentMode === 'endless' && activeWave >= 4) {
              if (r < 0.18) type = 'shield_brute';
              else if (r < 0.36) type = 'sapper';
              else if (r < 0.68) type = 'imp';
              else type = 'slime';
            } else if (currentMode === 'classic' && activeWave >= 3) {
              if (r < 0.14) type = 'shield_brute';
              else if (r < 0.28) type = 'sapper';
              else if (r < 0.64) type = 'imp';
              else type = 'slime';
            } else if (activeWave >= 2) {
              type = r < Math.min(0.55, 0.35 + activeWave * 0.05) ? 'imp' : 'slime';
            }
            spawnEnemy(type);
            waveCtrl.spawnedCount += 1;
          }
        }
      }

      updateWindmillsAndTowers(dt, true);
    }

    // 翻滚冰径减速圈更新
    for (let i = frostTrails.length - 1; i >= 0; i--) {
      const ft = frostTrails[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        frostTrails.splice(i, 1);
        continue;
      }
      for (const e of enemies) {
        if (e.hp > 0 && dist2(ft.x, ft.y, e.x, e.y) <= (ft.radius + e.radius) * (ft.radius + e.radius)) {
          e.slowTimer = Math.max(e.slowTimer, 0.8);
          e.slowFactor = Math.max(e.slowFactor, ft.slowAmt);
        }
      }
    }

    // 怪物寻路、Boids 分离力、障碍切向绕行与攻击（night 与 blitz 共用，blitz 下专注追击主角）
    if (state.phase === 'night' || state.phase === 'blitz') {
      const eSnapshot = [...enemies];
      for (const e of eSnapshot) {
        if (e.hp <= 0) continue;
        e.animTime += dt * (e.type === 'imp' ? 7 : 5);
        e.hitTimer = Math.max(0, e.hitTimer - dt);
        e.flashTimer = Math.max(0, e.flashTimer - dt);
        e.slowTimer = Math.max(0, e.slowTimer - dt);
        if (e.slowTimer <= 0) e.slowFactor = 0;
        e.attackCooldown = Math.max(0, e.attackCooldown - dt);
        decaySquash(e, dt);

        if ((e.freezeTimer || 0) > 0) {
          e.freezeTimer = Math.max(0, e.freezeTimer - dt);
          continue;
        }

        if (e.type === 'boss') {
          e.summonTimer -= dt;
          if (e.summonTimer <= 0 && enemies.length < 18) {
            e.summonTimer = 7.2;
            spawnEnemy('slime', e.x + randRange(-70, 70), e.y + randRange(-60, 60));
            spawnEnemy('imp', e.x + randRange(-70, 70), e.y + randRange(-60, 60));
            spawnPopup(e.x, e.y - 70, '召唤小怪!', '#A78BFA', 1.15);
          }

          if (e.slamCharge > 0) {
            e.slamCharge -= dt;
            if (e.slamCharge <= 0) {
              const slamR = 132;
              shockwaves.push({
                x: e.x,
                y: e.y,
                radius: 20,
                maxRadius: slamR,
                color: '#EF4444',
                life: 0.36,
                maxLife: 0.36,
              });
              addShake(10);
              safeSfx('impact', { volume: 0.8, rate: 0.7 });
              if (!hero.isDead && dist2(hero.x, hero.y, e.x, e.y) <= slamR * slamR) {
                damageHero(Math.round(e.dmg * 1.25));
              }
              if (dist2(base.x, base.y, e.x, e.y) <= (slamR + base.radius) * (slamR + base.radius)) {
                damageBuildingOrBase(base, Math.round(e.dmg * 1.25), e);
              }
              for (const slot of pads) {
                if (slot.building && dist2(slot.pad.x, slot.pad.y, e.x, e.y) <= (slamR + 36) * (slamR + 36)) {
                  damageBuildingOrBase(slot.building, Math.round(e.dmg * 1.25), e);
                }
              }
            }
            continue;
          }

          e.slamTimer -= dt;
          if (e.slamTimer <= 0) {
            e.slamTimer = 5.4;
            e.slamCharge = 1.35;
            spawnPopup(e.x, e.y - 68, '⚠️ 蓄力重击!', '#EF4444', 1.2);
            continue;
          }
        }

        // 目标优先级：blitz 只追主角；sapper 无视主角优先高速冲向有建筑的基座；night 其他怪近身主角 <150px -> 风车 / 城墙 / 建筑 -> 基地
        let targetObj = base;
        let targetX = base.x;
        let targetY = base.y;
        let targetRadius = base.radius;

        if (state.phase === 'blitz') {
          targetObj = hero;
          targetX = hero.x;
          targetY = hero.y;
          targetRadius = hero.radius;
        } else if (e.type === 'sapper') {
          let bestDist = Infinity;
          for (const slot of pads) {
            if (!slot.building) continue;
            const d = Math.hypot(slot.pad.x - e.x, slot.pad.y - e.y);
            if (d < bestDist) {
              bestDist = d;
              targetObj = slot.building;
              targetX = slot.pad.x;
              targetY = slot.pad.y;
              targetRadius = BUILDINGS[slot.building.type].radius;
            }
          }
        } else {
          const heroD2 = !hero.isDead ? dist2(e.x, e.y, hero.x, hero.y) : Infinity;
          if (heroD2 < 150 * 150) {
            targetObj = hero;
            targetX = hero.x;
            targetY = hero.y;
            targetRadius = hero.radius;
          } else {
            let bestScore = Math.hypot(base.x - e.x, base.y - e.y);
            for (const slot of pads) {
              if (!slot.building) continue;
              const d = Math.hypot(slot.pad.x - e.x, slot.pad.y - e.y);
              const bType = slot.building.type;
              // 阳光风车最招怪物眼红(-95优先级)，城墙其次(-70)
              const bias = bType === 'windmill' ? -95 : bType === 'wall' ? -70 : 0;
              const detectRange = bType === 'windmill' ? 380 : 260;
              const score = d + bias;
              if (d < detectRange && score < bestScore) {
                bestScore = score;
                targetObj = slot.building;
                targetX = slot.pad.x;
                targetY = slot.pad.y;
                targetRadius = BUILDINGS[bType].radius;
              }
            }
          }
        }

        const dx = targetX - e.x;
        const dy = targetY - e.y;
        const distToTarget = Math.hypot(dx, dy) || 1;
        e.facingLeft = dx <= 0;

        if (distToTarget <= targetRadius + e.range) {
          if (e.type === 'sapper') {
            const idx = enemies.indexOf(e);
            if (idx !== -1) enemies.splice(idx, 1);
            e.hp = 0;
            safeActionSfx('sapper_boom');
            addShake(7);
            shockwaves.push({
              x: e.x,
              y: e.y,
              radius: 16,
              maxRadius: 96,
              color: '#E11D48',
              life: 0.32,
              maxLife: 0.32,
            });
            spawnParticles(e.x, e.y, 18, ['#EF4444', '#A855F7', '#FACC15'], 80, 240, 5.5);
            spawnPopup(e.x, e.y - 32, '💥 爆破拆塔!', '#F43F5E', 1.15);
            damageBuildingOrBase(targetObj, e.dmg, e);
            continue;
          }
          if (e.attackCooldown <= 0) {
            e.attackCooldown = e.attackRate;
            applySquash(e, 1.2, 0.82);
            if (e.type === 'imp') {
              const ang = Math.atan2(dy, dx);
              projectiles.push({
                id: nextEntityId++,
                fromHero: false,
                kind: 'enemy_ink',
                x: e.x,
                y: e.y - 8,
                vx: Math.cos(ang) * 340,
                vy: Math.sin(ang) * 340,
                radius: 7,
                dmg: e.dmg,
                splash: 0,
                color: '#9333EA',
                life: 1.0,
                trail: [],
              });
            } else {
              if (targetObj === hero) damageHero(e.dmg);
              else damageBuildingOrBase(targetObj, e.dmg, e);
            }
          }
        } else {
          let steerX = dx / distToTarget;
          let steerY = dy / distToTarget;

          let sepX = 0;
          let sepY = 0;
          for (const other of enemies) {
            if (other === e) continue;
            const ox = e.x - other.x;
            const oy = e.y - other.y;
            const minSep = e.radius + other.radius + 14;
            const od2 = ox * ox + oy * oy;
            if (od2 > 0.001 && od2 < minSep * minSep) {
              const od = Math.sqrt(od2);
              const weight = (minSep - od) / minSep;
              sepX += (ox / od) * weight * 1.45;
              sepY += (oy / od) * weight * 1.45;
            }
          }

          let avoidX = 0;
          let avoidY = 0;
          if (state.phase === 'night') {
            for (const slot of pads) {
              if (!slot.building || slot.building === targetObj) continue;
              const bRad = BUILDINGS[slot.building.type].radius;
              const ax = e.x - slot.pad.x;
              const ay = e.y - slot.pad.y;
              const safeR = e.radius + bRad + 22;
              const ad2 = ax * ax + ay * ay;
              if (ad2 > 0.001 && ad2 < safeR * safeR) {
                const ad = Math.sqrt(ad2);
                const nx = ax / ad;
                const ny = ay / ad;
                const tx = -ny;
                const ty = nx;
                const side = tx * steerX + ty * steerY >= 0 ? 1 : -1;
                avoidX += nx * 0.9 + tx * side * 1.1;
                avoidY += ny * 0.9 + ty * side * 1.1;
              }
            }
          }

          steerX += sepX + avoidX;
          steerY += sepY + avoidY;
          const sLen = Math.hypot(steerX, steerY) || 1;
          const curSpeed = e.speed * (1 - e.slowFactor);
          e.x += (steerX / sLen) * curSpeed * dt;
          e.y += (steerY / sLen) * curSpeed * dt;

          const clamped = clampToIsland(e.x, e.y, e.radius);
          e.x = clamped.x;
          e.y = clamped.y;
        }
      }

      // 夜晚结束判定
      if (state.phase === 'night') {
        if (currentMode === 'endless') {
          if (state.phaseTimer <= 0 && (!waveCtrl.bossSpawned || waveCtrl.bossDefeated)) {
            for (const straggler of enemies) {
              spawnParticles(straggler.x, straggler.y, 8, ['#BAE6FD', '#FFFFFF'], 40, 120, 4);
            }
            enterDayPhase(state.wave + 1, { triggerPerks: true });
          }
        } else {
          if (state.day < WORLD_CONFIG.totalDays) {
            if (state.phaseTimer <= 0) {
              for (const straggler of enemies) {
                spawnParticles(straggler.x, straggler.y, 8, ['#BAE6FD', '#FFFFFF'], 40, 120, 4);
              }
              enterDayPhase(state.day + 1, { triggerPerks: true });
            }
          } else {
            if (waveCtrl.bossSpawned && waveCtrl.bossDefeated) {
              if (enemies.length === 0 || state.phaseTimer <= 0) {
                enemies = [];
                finishGame(true);
                return;
              }
            }
          }
        }
      }
    }

    // 子弹更新（含追踪弯道、回旋镖往返穿透、冰霜球溅射减速、闪电链附魔）
    const chainPerkStack = getPerkStack('chain_bolt');
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 5) p.trail.shift();

      if (p.kind === 'boomerang') {
        p.spinAngle = (p.spinAngle || 0) + dt * 18;
        if (!p.returning) {
          const stepX = p.vx * dt;
          const stepY = p.vy * dt;
          p.x += stepX;
          p.y += stepY;
          p.traveled += Math.hypot(stepX, stepY);
          if (p.traveled >= p.maxDist) {
            p.returning = true;
          }
        } else {
          const dx = hero.x - p.x;
          const dy = hero.y - p.y;
          const distToHero = Math.hypot(dx, dy) || 1;
          if (distToHero <= 28) {
            projectiles.splice(i, 1);
            continue;
          }
          const spd = p.speed * 1.15;
          p.vx = (dx / distToHero) * spd;
          p.vy = (dy / distToHero) * spd;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
      } else {
        if (p.kind === 'frost_orb') {
          p.spinAngle = (p.spinAngle || 0) + dt * 11;
        }
        // 彩虹追踪弹弯道制导
        if (p.fromHero && p.homing > 0) {
          let aim = null;
          let bestD2 = (220 + p.homing * 80) ** 2;
          if (state.phase === 'day' || state.phase === 'blitz') {
            for (const t of dayTargets) {
              if (!t.isCorrect || t.hp <= 0 || t.stunTimer > 0) continue;
              const d2 = dist2(p.x, p.y, t.x, t.y);
              if (d2 < bestD2) {
                bestD2 = d2;
                aim = t;
              }
            }
          }
          if (!aim && (state.phase === 'night' || state.phase === 'blitz')) {
            for (const e of enemies) {
              if (e.hp <= 0) continue;
              const d2 = dist2(p.x, p.y, e.x, e.y);
              if (d2 < bestD2) {
                bestD2 = d2;
                aim = e;
              }
            }
          }
          if (aim) {
            const desired = Math.atan2(aim.y - p.y, aim.x - p.x);
            const cur = Math.atan2(p.vy, p.vx);
            let diff = desired - cur;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            const maxTurn = (4.8 + p.homing * 2.2) * dt;
            const nextAng = cur + clamp(diff, -maxTurn, maxTurn);
            const spd = Math.hypot(p.vx, p.vy) || p.speed || 650;
            p.vx = Math.cos(nextAng) * spd;
            p.vy = Math.sin(nextAng) * spd;
          }
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }

      p.life -= dt;
      if (p.life <= 0) {
        projectiles.splice(i, 1);
        continue;
      }

      if (p.fromHero || p.fromBuilding) {
        let consume = false;

        const handleProjectileImpact = (ent, entType) => {
          const hitOpts = { fromHero: Boolean(p.fromHero), fromTower: Boolean(p.fromBuilding) };
          if (p.kind === 'frost_orb') {
            shockwaves.push({
              x: p.x,
              y: p.y,
              radius: 14,
              maxRadius: p.splash,
              color: 'frost_crack',
              life: 0.34,
              maxLife: 0.34,
            });
            spawnParticles(p.x, p.y, 10, ['#BAE6FD', '#38BDF8', '#FFFFFF'], 70, 190, 4);
            if (entType === 'enemy') {
              for (const other of [...enemies]) {
                if (dist2(p.x, p.y, other.x, other.y) <= (p.splash + other.radius) * (p.splash + other.radius)) {
                  other.slowTimer = Math.max(other.slowTimer, p.slowDur || 2.4);
                  other.slowFactor = Math.max(other.slowFactor, p.slowAmt || 0.45);
                  damageEnemy(other, other === ent ? p.dmg : Math.round(p.dmg * 0.65), other === ent && p.isCrit, hitOpts);
                }
              }
            } else if (entType === 'day') {
              damageDayTarget(ent, p.dmg);
            } else if (entType === 'crate') {
              damageWordCrate(ent, p.dmg);
            }
          } else if (p.splash > 0 && entType === 'enemy') {
            for (const other of [...enemies]) {
              if (dist2(p.x, p.y, other.x, other.y) <= (p.splash + other.radius) * (p.splash + other.radius)) {
                damageEnemy(other, other === ent ? p.dmg : Math.round(p.dmg * 0.55), other === ent && (p.isCrit || false), hitOpts);
              }
            }
          } else {
            if (entType === 'day') damageDayTarget(ent, p.dmg);
            else if (entType === 'crate') damageWordCrate(ent, p.dmg);
            else if (entType === 'enemy') damageEnemy(ent, p.dmg, Boolean(p.isCrit), hitOpts);
          }

          if (p.fromHero && chainPerkStack > 0) {
            triggerChainLightningFrom(ent.x, ent.y, ent, chainPerkStack * 2, Math.round(p.dmg * 0.45), '#FACC15', hitOpts);
          }

          // 彩墨弹跳词条：命中后向附近另一敌人弹射
          const ricochetStack = p.fromHero && p.kind !== 'boomerang' ? getPerkStack('ricochet') : 0;
          const ricochetsLeft = p.ricochetsLeft ?? ricochetStack;
          if (ricochetsLeft > 0 && entType === 'enemy') {
            const hitIds = p.hitIds ? new Set(p.hitIds) : new Set();
            hitIds.add(ent.id);
            let nextTarget = null;
            let bestD2 = 280 * 280;
            for (const cand of enemies) {
              if (cand.hp <= 0 || hitIds.has(cand.id)) continue;
              const d2 = dist2(ent.x, ent.y, cand.x, cand.y);
              if (d2 <= bestD2) {
                bestD2 = d2;
                nextTarget = cand;
              }
            }
            if (nextTarget) {
              const ra = Math.atan2(nextTarget.y - ent.y, nextTarget.x - ent.x);
              const spd = Math.max(580, p.speed || 640);
              projectiles.push({
                id: nextEntityId++,
                fromHero: true,
                kind: 'ricochet_bolt',
                x: ent.x,
                y: ent.y,
                vx: Math.cos(ra) * spd,
                vy: Math.sin(ra) * spd,
                speed: spd,
                radius: 8,
                dmg: Math.max(4, Math.round(p.dmg * 0.72)),
                isCrit: false,
                homing: 0,
                splash: 0,
                ricochetsLeft: ricochetsLeft - 1,
                hitIds,
                color: '#A855F7',
                life: 0.45,
                trail: [],
              });
            }
          }
        };

        if (p.fromHero && (state.phase === 'day' || state.phase === 'blitz')) {
          for (const t of [...dayTargets]) {
            if (t.hp <= 0 || t.stunTimer > 0) continue;
            if (p.kind === 'boomerang') {
              const hitSet = p.returning ? p.hitBackIds : p.hitOutIds;
              if (hitSet.has(t.id)) continue;
              if (dist2(p.x, p.y, t.x, t.y) <= (p.radius + t.radius) * (p.radius + t.radius)) {
                hitSet.add(t.id);
                handleProjectileImpact(t, 'day');
              }
            } else if (dist2(p.x, p.y, t.x, t.y) <= (p.radius + t.radius) * (p.radius + t.radius)) {
              handleProjectileImpact(t, 'day');
              consume = true;
              break;
            }
          }
        }

        if (!consume && (state.phase === 'night' || state.phase === 'blitz')) {
          for (const e of [...enemies]) {
            if (e.hp <= 0) continue;
            if (p.kind === 'boomerang') {
              const hitSet = p.returning ? p.hitBackIds : p.hitOutIds;
              if (hitSet.has(e.id)) continue;
              if (dist2(p.x, p.y, e.x, e.y) <= (p.radius + e.radius) * (p.radius + e.radius)) {
                hitSet.add(e.id);
                handleProjectileImpact(e, 'enemy');
              }
            } else if (dist2(p.x, p.y, e.x, e.y) <= (p.radius + e.radius) * (p.radius + e.radius)) {
              handleProjectileImpact(e, 'enemy');
              consume = true;
              break;
            }
          }
        }

        if (!consume && p.fromHero && state.phase === 'night') {
          for (const c of [...wordCrates]) {
            if (c.hp <= 0 || c.stunTimer > 0) continue;
            if (p.kind === 'boomerang') {
              const hitSet = p.returning ? p.hitBackIds : p.hitOutIds;
              if (hitSet.has(c.id)) continue;
              if (dist2(p.x, p.y, c.x, c.y) <= (p.radius + c.radius) * (p.radius + c.radius)) {
                hitSet.add(c.id);
                handleProjectileImpact(c, 'crate');
              }
            } else if (dist2(p.x, p.y, c.x, c.y) <= (p.radius + c.radius) * (p.radius + c.radius)) {
              handleProjectileImpact(c, 'crate');
              consume = true;
              break;
            }
          }
        }

        if (consume) {
          projectiles.splice(i, 1);
        }
      } else {
        if (!hero.isDead && dist2(p.x, p.y, hero.x, hero.y) <= (p.radius + hero.radius) * (p.radius + hero.radius)) {
          damageHero(p.dmg);
          projectiles.splice(i, 1);
          continue;
        }
        if (state.phase === 'night') {
          if (dist2(p.x, p.y, base.x, base.y) <= (p.radius + base.radius) * (p.radius + base.radius)) {
            damageBuildingOrBase(base, p.dmg);
            projectiles.splice(i, 1);
            continue;
          }
          for (const slot of pads) {
            if (!slot.building) continue;
            const bRad = BUILDINGS[slot.building.type].radius;
            if (dist2(p.x, p.y, slot.pad.x, slot.pad.y) <= (p.radius + bRad) * (p.radius + bRad)) {
              damageBuildingOrBase(slot.building, p.dmg);
              projectiles.splice(i, 1);
              break;
            }
          }
        }
      }
    }

    // 剑气、冲击波、闪电弧、激光束、粒子、飘字衰减
    for (let i = slashArcs.length - 1; i >= 0; i--) {
      slashArcs[i].life -= dt;
      if (slashArcs[i].life <= 0) slashArcs.splice(i, 1);
    }
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const s = shockwaves[i];
      s.life -= dt;
      const t = 1 - s.life / s.maxLife;
      s.radius = 20 + (s.maxRadius - 20) * t;
      if (s.life <= 0) shockwaves.splice(i, 1);
    }
    for (let i = lightningArcs.length - 1; i >= 0; i--) {
      lightningArcs[i].life -= dt;
      if (lightningArcs[i].life <= 0) lightningArcs.splice(i, 1);
    }
    for (let i = laserBeams.length - 1; i >= 0; i--) {
      laserBeams[i].life -= dt;
      if (laserBeams[i].life <= 0) laserBeams.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 240 * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pp = popups[i];
      pp.y += pp.vy * dt;
      pp.vy *= Math.pow(0.2, dt);
      pp.life -= dt;
      if (pp.life <= 0) popups.splice(i, 1);
    }
    base.flashTimer = Math.max(0, base.flashTimer - dt);

    // 轻量视口氛围粒子更新
    for (const m of ambientMotes) {
      m.u = (m.u + m.vx * dt) % 1;
      m.v = (m.v + m.vy * dt) % 1;
    }

    // 相机平滑跟随
    const halfWorldW = viewW / (2 * camZoom);
    const halfWorldH = viewH / (2 * camZoom);
    let targetCamX = hero.x;
    let targetCamY = hero.y;
    if (halfWorldW * 2 >= WORLD_CONFIG.width) {
      targetCamX = WORLD_CONFIG.width * 0.5;
    } else {
      targetCamX = clamp(targetCamX, halfWorldW - 30, WORLD_CONFIG.width - halfWorldW + 30);
    }
    if (halfWorldH * 2 >= WORLD_CONFIG.height) {
      targetCamY = WORLD_CONFIG.height * 0.5;
    } else {
      targetCamY = clamp(targetCamY, halfWorldH - 30, WORLD_CONFIG.height - halfWorldH + 30);
    }
    camX += (targetCamX - camX) * Math.min(1, dt * 8);
    camY += (targetCamY - camY) * Math.min(1, dt * 8);

    hudSyncTimer += dt;
    if (hudSyncTimer >= 0.14) {
      hudSyncTimer = 0;
      emitStateChange(false);
    }
  }

  // ---------- 13. Switch 卡通矢量兜底与 60FPS 裁剪渲染管线 ----------
  function drawShadow(x, y, rx, ry) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 零滤镜开销！使用 squash 弹性形变 + 轻量半透明白高亮椭圆叠加表现受击闪白
  function drawSpriteOrFallback(img, x, y, size, flipX, fallbackFn, flash = false, sx = 1, sy = 1, tilt = 0) {
    ctx.save();
    ctx.translate(x, y);
    if (tilt) ctx.rotate(tilt);
    ctx.scale((flipX ? -1 : 1) * sx, sy);

    if (isImgReady(img)) {
      ctx.drawImage(img, -size * 0.5, -size * 0.5, size, size);
      if (flash) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
        ctx.beginPath();
        ctx.ellipse(0, 0, size * 0.34, size * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      fallbackFn(flash);
      if (flash) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
        ctx.beginPath();
        ctx.ellipse(0, 0, size * 0.3, size * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawIslandWorld() {
    const w = WORLD_CONFIG.width;
    const h = WORLD_CONFIG.height;
    const m = WORLD_CONFIG.coastMargin;

    const sx = clamp(Math.floor(vpLeft - 16), 0, w);
    const sy = clamp(Math.floor(vpTop - 16), 0, h);
    const ex = clamp(Math.ceil(vpRight + 16), 0, w);
    const ey = clamp(Math.ceil(vpBottom + 16), 0, h);
    const sw = ex - sx;
    const sh = ey - sy;

    // 1. 离屏地形切片极速绘制（仅拷贝当前视口内像素）
    if (terrainReady && terrainCanvas && sw > 0 && sh > 0) {
      ctx.drawImage(terrainCanvas, sx, sy, sw, sh, sx, sy, sw, sh);
    } else {
      ctx.fillStyle = '#0EA5E9';
      ctx.fillRect(0, 0, w, h);
      drawRoundedRectPath(ctx, m, m, w - m * 2, h - m * 2, 175);
      ctx.fillStyle = '#FDE68A';
      ctx.fill();
      const gm = m + 42;
      drawRoundedRectPath(ctx, gm, gm, w - gm * 2, h - gm * 2, 145);
      ctx.fillStyle = '#7ED957';
      ctx.fill();
    }

    // 2. 仅绘制视口内的动态海浪波纹
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    const waveOffset = Math.sin(worldTime * 1.8) * 14;
    const startWy = Math.max(70, Math.floor((sy - 40) / 140) * 140 + 70);
    const startWx = Math.max(70, Math.floor((sx - 40) / 220) * 220 + 70);
    for (let wy = startWy; wy < Math.min(h, ey + 40); wy += 140) {
      for (let wx = startWx; wx < Math.min(w, ex + 40); wx += 220) {
        if (wx > m + 20 && wx < w - m - 20 && wy > m + 20 && wy < h - m - 20) continue;
        ctx.beginPath();
        ctx.arc(wx + waveOffset, wy, 26, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
    }
    ctx.restore();

    if (currentMode === 'blitz') return;

    // 3. 8 个基座圆盘（视口外裁剪）
    const padImg = assets.buildingsLv3[3];
    const padImgReady = isImgReady(padImg);
    for (const slot of pads) {
      if (!isInViewport(slot.pad.x, slot.pad.y, 120)) continue;
      const isNear = activePad === slot;
      ctx.save();
      if (slot.building) {
        // 已建防御塔：精巧石砌圆台底座
        ctx.beginPath();
        ctx.arc(slot.pad.x, slot.pad.y + 3, 41, 0, Math.PI * 2);
        ctx.fillStyle = '#CBD5E1';
        ctx.fill();
        ctx.lineWidth = isNear ? 4 : 2.8;
        ctx.strokeStyle = isNear ? '#F97316' : '#334155';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(slot.pad.x, slot.pad.y + 2, 31, 0, Math.PI * 2);
        ctx.fillStyle = isNear ? '#FEF08A' : '#E2E8F0';
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = '#64748B';
        ctx.stroke();

        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(slot.pad.x + Math.cos(a) * 31, slot.pad.y + 2 + Math.sin(a) * 31);
          ctx.lineTo(slot.pad.x + Math.cos(a) * 41, slot.pad.y + 3 + Math.sin(a) * 41);
          ctx.stroke();
        }
      } else if (padImgReady) {
        const s = isNear ? 92 : 82;
        ctx.drawImage(padImg, slot.pad.x - s / 2, slot.pad.y - s / 2, s, s);
        if (isNear) {
          ctx.beginPath();
          ctx.arc(slot.pad.x, slot.pad.y, 44, 0, Math.PI * 2);
          ctx.lineWidth = 4;
          ctx.strokeStyle = '#F97316';
          ctx.stroke();
        }
      } else {
        ctx.beginPath();
        ctx.arc(slot.pad.x, slot.pad.y, 40, 0, Math.PI * 2);
        ctx.fillStyle = isNear ? '#FEF08A' : '#E2E8F0';
        ctx.fill();
        ctx.lineWidth = isNear ? 4.5 : 3;
        ctx.strokeStyle = isNear ? '#F97316' : '#64748B';
        ctx.setLineDash([8, 6]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = isNear ? '#EA580C' : '#475569';
        ctx.font = '700 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const hintIcon = BUILDINGS[slot.pad.hintType]?.icon || '+';
        ctx.fillText(hintIcon, slot.pad.x, slot.pad.y);
      }

      // 靠近基座射程圈预览
      if (isNear) {
        const previewType = slot.building ? slot.building.type : slot.pad.hintType || 'turret';
        const previewLv = slot.building ? slot.building.level : 1;
        const lvCfg = BUILDINGS[previewType]?.levels?.[previewLv - 1];
        const baseRange = lvCfg?.range || 0;
        const range = baseRange > 0 ? baseRange * (1 + 0.18 * getPerkStack('tower_overclock')) : 0;
        if (range > 0) {
          ctx.beginPath();
          ctx.arc(slot.pad.x, slot.pad.y, range, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
          ctx.fill();
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = 'rgba(2, 132, 199, 0.55)';
          ctx.setLineDash([12, 8]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
      ctx.restore();
    }
  }

  function drawAimAndLockOn() {
    if (hero.isDead || !lockedTarget) return;
    const tx = lockedTarget.x;
    const ty = lockedTarget.y;
    const isNight = state.phase === 'night';
    const color = isNight ? '#F97316' : '#38BDF8';

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(hero.x, hero.y);
    ctx.lineTo(tx, ty);
    ctx.strokeStyle = isNight ? 'rgba(249, 115, 22, 0.45)' : 'rgba(56, 189, 248, 0.5)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 8]);
    ctx.stroke();
    ctx.setLineDash([]);

    const r = (lockedTarget.radius || 28) + 12 + Math.sin(worldTime * 8) * 3;
    ctx.translate(tx, ty + 8);
    ctx.rotate(worldTime * 2.8);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, r, i * (Math.PI / 2) + 0.18, i * (Math.PI / 2) + Math.PI / 2 - 0.18);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawThornRing(x, y, r) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(worldTime * 0.8);
    ctx.strokeStyle = '#84CC16';
    ctx.fillStyle = '#BEF264';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    const spikes = 10;
    for (let i = 0; i < spikes; i++) {
      const a = (i / spikes) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(r - 2, -4);
      ctx.lineTo(r + 9, 0);
      ctx.lineTo(r - 2, 4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#365314';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawBaseEntity() {
    if (!isInViewport(base.x, base.y, 160)) return;
    drawShadow(base.x, base.y + 38, 66, 22);
    if (getPerkStack('thorn_wall') > 0) {
      drawThornRing(base.x, base.y + 8, base.radius + 8);
    }

    const img = assets.buildings[0];
    const breath = 1 + Math.sin(worldTime * 2.6) * 0.015;
    drawSpriteOrFallback(
      img,
      base.x,
      base.y - 12,
      148,
      false,
      (flash) => {
        ctx.fillStyle = flash ? '#FFFFFF' : '#F8FAFC';
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 4;
        drawRoundedRectPath(ctx, -50, -34, 100, 74, 18);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#0284C7';
        ctx.beginPath();
        ctx.moveTo(-60, -28);
        ctx.lineTo(0, -68);
        ctx.lineTo(60, -28);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FFC312';
        ctx.beginPath();
        ctx.arc(0, 4, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      },
      base.flashTimer > 0,
      base.squashX * breath,
      base.squashY / breath,
      base.tilt,
    );

    const bw = 110;
    const ratio = clamp(base.hp / base.maxHp, 0, 1);
    ctx.save();
    drawRoundedRectPath(ctx, base.x - bw / 2, base.y - 96, bw, 12, 6);
    ctx.fillStyle = '#1E293B';
    ctx.fill();
    drawRoundedRectPath(ctx, base.x - bw / 2 + 2, base.y - 94, (bw - 4) * ratio, 8, 4);
    ctx.fillStyle = ratio > 0.4 ? '#84CC16' : '#EF4444';
    ctx.fill();
    ctx.restore();
  }

  function drawBuildingEntity(slot) {
    const b = slot.building;
    const { x, y } = slot.pad;
    if (!isInViewport(x, y, 130)) return;
    const cfg = BUILDINGS[b.type];
    drawShadow(x, y + 22, 34, 12);

    // 寒冰减速塔地面旋转冰霜虚线环
    if (b.type === 'frost') {
      ctx.save();
      ctx.translate(x, y + 4);
      ctx.rotate(b.spinAngle || 0);
      ctx.strokeStyle = b.level >= 3 && b.branchId === 'storm' ? 'rgba(96, 165, 250, 0.55)' : 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, 56 + b.level * 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 城墙荆棘光环
    if (b.type === 'wall' && getPerkStack('thorn_wall') > 0) {
      drawThornRing(x, y + 4, 42);
    }

    // 超载金光圈
    if (state.towerOverdriveTimer > 0 && (b.type === 'turret' || b.type === 'frost' || b.type === 'windmill')) {
      ctx.save();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y + 4, 42 + Math.sin(worldTime * 10) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const bIdx = b.type === 'wall' ? 1 : b.type === 'turret' ? 2 : b.type === 'frost' ? 3 : 0;
    const lv3Idx = b.type === 'wall' ? 0 : b.type === 'turret' ? 1 : b.type === 'frost' ? 2 : 0;
    const img = b.type === 'windmill' ? null : b.level >= 3 ? assets.buildingsLv3[lv3Idx] : assets.buildings[bIdx];

    drawSpriteOrFallback(
      img,
      x,
      y - 10,
      b.level >= 3 ? 88 : 78,
      false,
      (flash) => {
        ctx.fillStyle = flash ? '#FFFFFF' : cfg.accent;
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 3.5;
        if (b.type === 'wall') {
          drawRoundedRectPath(ctx, -28, -22, 56, 46, 12);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FEF3C7';
          ctx.fillRect(-18, -12, 36, 10);
        } else if (b.type === 'turret') {
          drawRoundedRectPath(ctx, -24, -18, 48, 42, 12);
          ctx.fill();
          ctx.stroke();
        } else if (b.type === 'windmill') {
          // 阳光风车草绿屋顶小屋塔体
          ctx.fillStyle = flash ? '#FFFFFF' : '#FEF3C7';
          drawRoundedRectPath(ctx, -24, -12, 48, 38, 10);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#84CC16';
          ctx.beginPath();
          ctx.moveTo(-30, -10);
          ctx.lineTo(0, -34);
          ctx.lineTo(30, -10);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#D97706';
          drawRoundedRectPath(ctx, -9, 6, 18, 20, 4);
          ctx.fill();
          ctx.stroke();
        } else {
          drawRoundedRectPath(ctx, -24, -16, 48, 40, 12);
          ctx.fill();
          ctx.stroke();
        }
      },
      b.flashTimer > 0,
      b.squashX,
      b.squashY,
      b.tilt,
    );

    // 防御塔活体上层动画
    if (b.type === 'turret') {
      ctx.save();
      ctx.translate(x, y - 22);
      ctx.rotate(b.aimAngle || 0);
      const recoilOff = -(b.recoil || 0) * 7;
      ctx.translate(recoilOff, 0);

      // 炮台转盘
      ctx.fillStyle = b.level >= 3 ? '#FACC15' : '#38BDF8';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (b.level >= 3 && b.branchId === 'spread') {
        // 3 根并行金蓝炮管
        [-9, 0, 9].forEach((py, idx) => {
          ctx.fillStyle = idx === 1 ? '#FACC15' : '#0284C7';
          drawRoundedRectPath(ctx, 4, py - 3.5, 22, 7, 3);
          ctx.fill();
          ctx.stroke();
        });
      } else if (b.level >= 3 && b.branchId === 'sniper') {
        // 长棱镜聚能炮管
        ctx.fillStyle = '#38BDF8';
        drawRoundedRectPath(ctx, 4, -5, 32, 10, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(34, 0, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        // 双管水枪炮台
        [-5, 5].forEach((py) => {
          ctx.fillStyle = '#F97316';
          drawRoundedRectPath(ctx, 4, py - 3, 19, 6, 2.5);
          ctx.fill();
          ctx.stroke();
        });
      }

      // 枪口火花
      if ((b.muzzleFlashTimer || 0) > 0) {
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(28, 0, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (b.type === 'frost') {
      // 上下律动旋转的菱形冰晶
      const bob = Math.sin(worldTime * 4 + x) * 5;
      ctx.save();
      ctx.translate(x, y - 34 + bob);
      ctx.rotate(Math.sin(worldTime * 2.5 + x) * 0.22);
      ctx.fillStyle = b.level >= 3 && b.branchId === 'storm' ? '#93C5FD' : '#BAE6FD';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(12, 0);
      ctx.lineTo(0, 16);
      ctx.lineTo(-12, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-3, -4, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (b.type === 'windmill') {
      // 平滑旋转的四叶木质大风车扇叶
      ctx.save();
      ctx.translate(x, y - 22);
      ctx.rotate(b.spinAngle || 0);
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 2);
        ctx.fillStyle = '#FEF3C7';
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 2.5;
        drawRoundedRectPath(ctx, -5, -36, 10, 30, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(-2, -32, 4, 22);
        ctx.restore();
      }
      ctx.fillStyle = '#F97316';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 防御塔词能弧形条 & 低能休眠提醒
    if (b.type === 'turret' || b.type === 'frost') {
      const maxE = b.maxEnergy || getTowerMaxEnergy();
      const curE = typeof b.energy === 'number' ? b.energy : maxE;
      const eRatio = clamp(curE / maxE, 0, 1);
      const isDormant = curE < 20;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(x, y + 3, 35, Math.PI * 0.18, Math.PI * 0.82);
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.stroke();

      if (eRatio > 0.01) {
        ctx.beginPath();
        ctx.arc(x, y + 3, 35, Math.PI * 0.18, Math.PI * 0.18 + Math.PI * 0.64 * eRatio);
        ctx.lineWidth = 3.2;
        ctx.strokeStyle = isDormant ? '#FACC15' : '#38BDF8';
        ctx.stroke();
      }

      if (isDormant && Math.sin(worldTime * 9) > -0.25) {
        ctx.font = '900 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#1E293B';
        ctx.strokeText('⚡', x, y - 52);
        ctx.fillStyle = '#FACC15';
        ctx.fillText('⚡', x, y - 52);
      }
      ctx.restore();
    }

    // 血条与 Lv3 附魔小绶带
    ctx.save();
    if (b.hp < b.maxHp) {
      const bw = 54;
      const ratio = clamp(b.hp / b.maxHp, 0, 1);
      drawRoundedRectPath(ctx, x - bw / 2, y - 58, bw, 8, 4);
      ctx.fillStyle = '#1E293B';
      ctx.fill();
      drawRoundedRectPath(ctx, x - bw / 2 + 1.5, y - 56.5, (bw - 3) * ratio, 5, 2.5);
      ctx.fillStyle = '#38BDF8';
      ctx.fill();
    }

    if (b.level >= 3 && (b.branchName || b.enchantWord)) {
      const floatY = y - 68 + Math.sin(worldTime * 3.5 + x) * 3;
      const label = b.branchName ? `✨ ${b.branchName}` : `✨ ${b.enchantWord}`;
      ctx.font = '800 12px sans-serif';
      const tw = ctx.measureText(label).width + 16;
      drawRoundedRectPath(ctx, x - tw / 2, floatY - 11, tw, 20, 10);
      ctx.fillStyle = '#FEF08A';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#1E293B';
      ctx.stroke();
      ctx.fillStyle = '#92400E';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x, floatY - 1);
    }
    ctx.restore();
  }

  function drawHeroEntity() {
    if (hero.isDead) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(hero.x, hero.y, 34, 0, Math.PI * 2);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${Math.ceil(hero.respawnTimer)}s`, hero.x, hero.y);
      ctx.restore();
      return;
    }

    for (const ghost of hero.afterimages) {
      ctx.save();
      ctx.globalAlpha = (ghost.life / ghost.maxLife) * 0.45;
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(ghost.x, ghost.y - 6, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawShadow(hero.x, hero.y + 18, 22, 9);

    const frameIdx = Math.floor(hero.animTime) % 4;
    let img = assets.heroAction[0];
    if (hero.rollTimer > 0) {
      img = assets.heroAction[3];
    } else if (hero.actionTimer > 0) {
      img = hero.actionTimer > 0.22 ? assets.heroAction[1] : assets.heroAction[2];
    } else if (hero.moving) {
      img = assets.heroRun[frameIdx];
    }
    const flipX = hero.facing < 0;

    // 迈步呼吸弹性律动
    const strideSx = hero.moving ? 1 + Math.sin(hero.animTime * 2) * 0.05 : 1 + Math.sin(worldTime * 3.5) * 0.025;
    const strideSy = 1 / strideSx;
    const strideTilt = hero.moving ? Math.sin(hero.animTime * 2) * 0.06 : 0;

    ctx.save();
    if (hero.invulnTimer > 0 && Math.floor(worldTime * 20) % 2 === 0) {
      ctx.globalAlpha = 0.72;
    }
    drawSpriteOrFallback(
      img,
      hero.x,
      hero.y - 8,
      74,
      flipX,
      (flash) => {
        ctx.fillStyle = flash ? '#FFFFFF' : '#38BDF8';
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 3;
        drawRoundedRectPath(ctx, -18, -14, 36, 36, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FEF3C7';
        ctx.beginPath();
        ctx.arc(0, -22, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#F97316';
        drawRoundedRectPath(ctx, -12, -30, 26, 11, 5);
        ctx.fill();
        ctx.stroke();
      },
      hero.flashTimer > 0,
      hero.squashX * strideSx,
      hero.squashY * strideSy,
      hero.tilt + strideTilt,
    );
    ctx.restore();

    // 词能狂热状态外圈光环
    if (hero.overloadTimer > 0) {
      ctx.save();
      ctx.strokeStyle = Math.floor(worldTime * 12) % 2 === 0 ? '#FACC15' : '#38BDF8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(hero.x, hero.y - 4, 34 + Math.sin(worldTime * 14) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 主角身侧叠加绘制 4 把武器真图精灵（非翻滚时显示，实时跟随 aimAngle 旋转，左瞄垂直镜像防倒拿）
    if (hero.rollTimer <= 0) {
      const wpnIdx = Math.max(0, HERO_WEAPONS.findIndex((w) => w.id === currentWeaponId));
      const wpnImg = assets.weapons[wpnIdx];
      const aim = hero.aimAngle || 0;
      const aimLeft = Math.cos(aim) < 0;
      const recoilOff = (hero.weaponRecoil || 0) * 8;
      const swing =
        hero.actionTimer > 0
          ? Math.sin((hero.actionTimer / 0.22) * Math.PI) * 0.24
          : Math.sin(worldTime * 4.5) * 0.04;
      const handDist = 21 - recoilOff;
      const hx = hero.x + Math.cos(aim) * handDist;
      const hy = hero.y - 6 + Math.sin(aim) * handDist;

      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(aim + (aimLeft ? -swing : swing));
      if (aimLeft) ctx.scale(1, -1);
      if (isImgReady(wpnImg)) {
        const wSize = 44;
        ctx.drawImage(wpnImg, -wSize * 0.34, -wSize * 0.5, wSize, wSize);
      } else {
        const weaponCfg = getWeaponConfig();
        ctx.fillStyle = weaponCfg.color || '#FFC312';
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 2.5;
        drawRoundedRectPath(ctx, -6, -6, 24, 12, 4);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // 换弹读秒明快弧形进度条
    if (hero.reloadTimer > 0 && hero.reloadDuration > 0) {
      const pct = clamp(1 - hero.reloadTimer / hero.reloadDuration, 0, 1);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(hero.x, hero.y + 18, 26, Math.PI * 0.14, Math.PI * 0.86);
      ctx.lineWidth = 6.5;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.65)';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(hero.x, hero.y + 18, 26, Math.PI * 0.14, Math.PI * 0.14 + Math.PI * 0.72 * pct);
      ctx.lineWidth = 4.2;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();
      ctx.restore();
    }

    // 小鱼无人机绘制
    for (const drone of fishDrones) {
      ctx.save();
      ctx.translate(drone.x, drone.y);
      ctx.scale(drone.squashX, drone.squashY);
      ctx.fillStyle = '#F97316';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 小尾巴
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(-17, -6);
      ctx.lineTo(-17, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 小眼睛
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(5, -2, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(6, -2, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawDayTargetEntity(t) {
    if (!isInViewport(t.x, t.y, 130)) return;
    drawShadow(t.x, t.y + 20, 28, 10);
    const wobble = t.wobbleTimer > 0 ? Math.sin(worldTime * 45) * 4 : 0;

    let img = null;
    if (t.kind === 'tree') {
      img = t.wobbleTimer > 0 ? assets.props[1] : assets.props[0];
    } else if (t.kind === 'crystal') {
      img = t.wobbleTimer > 0 ? assets.props[3] : assets.props[2];
    } else {
      const fIdx = t.stunTimer > 0 ? 1 : Math.floor(worldTime * 4) % 2 === 0 ? 0 : 2;
      img = assets.slime[fIdx];
    }

    const breathSx = t.kind === 'word_slime' ? 1 + Math.sin(worldTime * 5 + t.id) * 0.06 : 1;
    drawSpriteOrFallback(
      img,
      t.x + wobble,
      t.y - 10,
      t.kind === 'word_slime' ? 68 : 78,
      t.kind === 'word_slime' ? t.facing > 0 : false,
      (flash) => {
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 3;
        if (t.kind === 'tree') {
          ctx.fillStyle = '#92400E';
          drawRoundedRectPath(ctx, -9, -4, 18, 28, 5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = flash ? '#FFFFFF' : '#84CC16';
          ctx.beginPath();
          ctx.arc(0, -18, 25, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (t.kind === 'crystal') {
          ctx.fillStyle = flash ? '#FFFFFF' : '#38BDF8';
          ctx.beginPath();
          ctx.moveTo(0, -36);
          ctx.lineTo(22, -6);
          ctx.lineTo(14, 20);
          ctx.lineTo(-14, 20);
          ctx.lineTo(-22, -6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = flash ? '#FFFFFF' : '#A78BFA';
          ctx.beginPath();
          ctx.arc(0, 0, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(-8, -4, 5, 0, Math.PI * 2);
          ctx.arc(6, -4, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      },
      t.flashTimer > 0,
      t.squashX * breathSx,
      t.squashY / breathSx,
      t.tilt,
    );

    if (t.stunTimer > 0) {
      ctx.save();
      ctx.fillStyle = '#FACC15';
      ctx.font = '700 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💫', t.x + Math.sin(worldTime * 10) * 14, t.y - 44);
      ctx.restore();
    }
  }

  function drawWordCrateEntity(c) {
    if (!isInViewport(c.x, c.y, 120)) return;
    const bob = Math.sin(c.bobPhase) * 4;
    drawShadow(c.x, c.y + 18, 26, 9);
    ctx.save();
    ctx.translate(c.x, c.y + bob);
    ctx.scale(c.squashX, c.squashY);

    // 发光底环
    ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, 34 + Math.sin(worldTime * 6) * 3, 0, Math.PI * 2);
    ctx.fill();

    // 宝箱盒体
    ctx.fillStyle = c.flashTimer > 0 ? '#FFFFFF' : '#F59E0B';
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3;
    drawRoundedRectPath(ctx, -22, -14, 44, 30, 8);
    ctx.fill();
    ctx.stroke();

    // 金色盒盖与锁扣
    ctx.fillStyle = '#FACC15';
    drawRoundedRectPath(ctx, -24, -20, 48, 13, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38BDF8';
    drawRoundedRectPath(ctx, -6, -11, 12, 12, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawEnemyEntity(e) {
    if (!isInViewport(e.x, e.y, 140)) return;
    drawShadow(e.x, e.y + e.radius * 0.55, e.radius * 0.95, e.radius * 0.35);

    let frameIdx = 0;
    if (e.type === 'boss') {
      if (e.hitTimer > 0) frameIdx = 1;
      else if (e.slamCharge > 0 || e.attackCooldown > e.attackRate - 0.28) frameIdx = 2;
      else frameIdx = 0;
    } else {
      if (e.hitTimer > 0) frameIdx = 1;
      else if (e.attackCooldown > e.attackRate - 0.25) frameIdx = 3;
      else frameIdx = Math.floor(e.animTime) % 2 === 0 ? 0 : 2;
    }

    const isSpecialType = e.type === 'shield_brute' || e.type === 'sapper';
    const list = e.type === 'boss' ? assets.boss : e.type === 'imp' ? assets.imp : assets.slime;
    const img = isSpecialType ? null : list[frameIdx];
    const flipX = !e.facingLeft;
    const drawSize = e.type === 'boss' ? 128 : e.type === 'imp' ? 66 : e.type === 'shield_brute' ? 76 : 64;
    const hopSx = (e.freezeTimer || 0) > 0 ? 1 : 1 + Math.sin(e.animTime * 2.2) * 0.055;

    ctx.save();
    if (e.type === 'boss' && e.slamCharge > 0) {
      const progress = 1 - e.slamCharge / 1.35;
      ctx.beginPath();
      ctx.arc(e.x, e.y, 132, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(239, 68, 68, ${0.15 + progress * 0.25})`;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#EF4444';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(e.x, e.y, 132 * progress, 0, Math.PI * 2);
      ctx.strokeStyle = '#FCA5A5';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // 拆塔爆破球：红紫闪烁自爆光环
    if (e.type === 'sapper') {
      const pulse = 0.5 + 0.5 * Math.sin(worldTime * 16 + e.id);
      ctx.beginPath();
      ctx.arc(e.x, e.y - 4, e.radius + 10 + pulse * 5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(225, 29, 72, ${(0.14 + pulse * 0.16).toFixed(2)})`;
      ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = pulse > 0.5 ? '#EF4444' : '#A855F7';
      ctx.stroke();
    }

    drawSpriteOrFallback(
      img,
      e.x,
      e.y - 8,
      drawSize,
      flipX,
      (flash) => {
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 3;
        if (e.type === 'shield_brute') {
          ctx.fillStyle = flash ? '#FFFFFF' : '#1D4ED8';
          drawRoundedRectPath(ctx, -e.radius, -e.radius * 0.9, e.radius * 2, e.radius * 1.85, 14);
          ctx.fill();
          ctx.stroke();
          // 头盔护额与小角
          ctx.fillStyle = '#93C5FD';
          drawRoundedRectPath(ctx, -e.radius * 0.72, -e.radius * 0.65, e.radius * 1.44, e.radius * 0.48, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(-8, -2, 4.5, 0, Math.PI * 2);
          ctx.arc(8, -2, 4.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (e.type === 'sapper') {
          ctx.fillStyle = flash ? '#FFFFFF' : '#9333EA';
          ctx.beginPath();
          ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // 炸弹引信与火花
          ctx.fillStyle = '#334155';
          drawRoundedRectPath(ctx, -5, -e.radius - 6, 10, 8, 3);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = Math.floor(worldTime * 18) % 2 === 0 ? '#FACC15' : '#EF4444';
          ctx.beginPath();
          ctx.arc(0, -e.radius - 10, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          ctx.arc(-6, -3, 4, 0, Math.PI * 2);
          ctx.arc(6, -3, 4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = flash
            ? '#FFFFFF'
            : e.slowTimer > 0 || (e.freezeTimer || 0) > 0
              ? '#38BDF8'
              : e.type === 'boss'
                ? '#7C3AED'
                : e.type === 'imp'
                  ? '#EC4899'
                  : '#4ADE80';
          ctx.beginPath();
          ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(-e.radius * 0.35, -e.radius * 0.2, e.radius * 0.22, 0, Math.PI * 2);
          ctx.fill();
          if (e.hitTimer > 0) {
            ctx.strokeStyle = '#1E293B';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(-e.radius * 0.35, -e.radius * 0.2, e.radius * 0.12, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      },
      e.flashTimer > 0,
      e.squashX * hopSx,
      e.squashY / hopSx,
      e.tilt,
    );

    // 词盾护法：头顶/周身亮蓝六边形词盾光环
    if (e.type === 'shield_brute' && !e.shieldBroken) {
      ctx.save();
      ctx.translate(e.x, e.y - 6);
      ctx.rotate(worldTime * 1.4);
      const hr = e.radius + 11;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        if (k === 0) ctx.moveTo(Math.cos(a) * hr, Math.sin(a) * hr);
        else ctx.lineTo(Math.cos(a) * hr, Math.sin(a) * hr);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.fill();
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = '#38BDF8';
      ctx.stroke();
      ctx.restore();
    }

    if (e.slowTimer > 0 || (e.freezeTimer || 0) > 0) {
      ctx.fillStyle = (e.freezeTimer || 0) > 0 ? 'rgba(186, 230, 253, 0.62)' : 'rgba(56, 189, 248, 0.35)';
      ctx.beginPath();
      ctx.arc(e.x, e.y - 6, e.radius * 0.92, 0, Math.PI * 2);
      ctx.fill();
    }
    if (e.hitTimer > 0) {
      ctx.fillStyle = '#FACC15';
      ctx.font = '700 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⭐', e.x - 10, e.y - e.radius - 14);
      ctx.fillText('⭐', e.x + 12, e.y - e.radius - 10);
    }

    if (e.hp < e.maxHp || e.type === 'boss') {
      const bw = e.type === 'boss' ? 96 : 44;
      const ratio = clamp(e.hp / e.maxHp, 0, 1);
      const by = e.y - e.radius - (e.type === 'boss' ? 28 : 18);
      drawRoundedRectPath(ctx, e.x - bw / 2, by, bw, 8, 4);
      ctx.fillStyle = '#1E293B';
      ctx.fill();
      drawRoundedRectPath(ctx, e.x - bw / 2 + 1.5, by + 1.5, (bw - 3) * ratio, 5, 2.5);
      ctx.fillStyle = e.type === 'boss' ? '#F97316' : '#EF4444';
      ctx.fill();
    }
    ctx.restore();
  }

  function drawLootEntity(d) {
    if (!isInViewport(d.x, d.y, 80)) return;
    const bobY = d.y + Math.sin(d.bobPhase) * 4;
    drawShadow(d.x, d.y + 10, 11, 5);
    ctx.save();
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2.5;
    if (d.kind === 'wood') {
      ctx.fillStyle = '#D97706';
      drawRoundedRectPath(ctx, d.x - 10, bobY - 8, 20, 14, 5);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.moveTo(d.x, bobY - 11);
      ctx.lineTo(d.x + 10, bobY);
      ctx.lineTo(d.x, bobY + 11);
      ctx.lineTo(d.x - 10, bobY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWordBubbles() {
    const list = state.phase === 'night' ? wordCrates : state.phase === 'day' || state.phase === 'blitz' ? dayTargets : [];
    if (list.length === 0) return;
    for (const t of list) {
      if (!isInViewport(t.x, t.y, 160)) continue;
      const text = t.word?.en || '';
      if (!text) continue;
      ctx.save();
      ctx.font = '800 17px "Nunito", "PingFang SC", sans-serif';
      const tw = Math.max(66, ctx.measureText(text).width + 26);
      const bx = t.x - tw / 2;
      const by = t.y - 78;

      drawRoundedRectPath(ctx, bx, by + 4, tw, 32, 12);
      ctx.fillStyle = t.stunTimer > 0 ? '#E11D48' : '#1E293B';
      ctx.fill();

      drawRoundedRectPath(ctx, bx, by, tw, 32, 12);
      ctx.fillStyle = t.stunTimer > 0 ? '#FFE4E6' : state.phase === 'night' ? '#FEF9C3' : '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = t.stunTimer > 0 ? '#E11D48' : '#1E293B';
      ctx.stroke();

      ctx.fillStyle = t.stunTimer > 0 ? '#BE123C' : '#0F172A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, t.x, by + 16);

      if (t.hp < t.maxHp) {
        const bw = tw - 12;
        const ratio = clamp(t.hp / t.maxHp, 0, 1);
        drawRoundedRectPath(ctx, t.x - bw / 2, by + 35, bw, 6, 3);
        ctx.fillStyle = '#1E293B';
        ctx.fill();
        drawRoundedRectPath(ctx, t.x - bw / 2 + 1, by + 36, (bw - 2) * ratio, 4, 2);
        ctx.fillStyle = '#84CC16';
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawNightLightingOverlay() {
    if (nightAlpha <= 0.01) return;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = `rgba(18, 28, 66, ${nightAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, viewW, viewH);

    // 预烘焙 128×128 暖金光晕零 Gradient 分配极速叠绘
    ctx.globalCompositeOperation = 'lighter';
    const drawWarmGlow = (wx, wy, radiusWorld, alpha = 0.25) => {
      const sx = (wx - camX) * camZoom + viewW * 0.5;
      const sy = (wy - camY) * camZoom + viewH * 0.5;
      const sr = radiusWorld * camZoom;
      if (sx + sr < 0 || sx - sr > viewW || sy + sr < 0 || sy - sr > viewH) return;
      if (warmGlowCanvas) {
        ctx.globalAlpha = alpha;
        ctx.drawImage(warmGlowCanvas, sx - sr, sy - sr, sr * 2, sr * 2);
      } else {
        ctx.globalAlpha = alpha * 0.35;
        ctx.fillStyle = '#FFE082';
        ctx.beginPath();
        ctx.arc(sx, sy, sr * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    drawWarmGlow(base.x, base.y, 280, 0.36);
    drawWarmGlow(base.x - 106, base.y - 126, 115, 0.28);
    drawWarmGlow(base.x + 106, base.y - 126, 115, 0.28);
    drawWarmGlow(base.x - 106, base.y + 86, 115, 0.28);
    drawWarmGlow(base.x + 106, base.y + 86, 115, 0.28);
    if (!hero.isDead) drawWarmGlow(hero.x, hero.y, 220, 0.3);
    for (const slot of pads) {
      if (slot.building) drawWarmGlow(slot.pad.x, slot.pad.y, 165, 0.24);
    }
    for (const c of wordCrates) {
      drawWarmGlow(c.x, c.y, 140, 0.28);
    }
    ctx.restore();
  }

  function drawScreenEdgeArrows() {
    const targets = state.phase === 'night' ? wordCrates : state.phase === 'day' || state.phase === 'blitz' ? dayTargets : [];
    if (targets.length === 0) return;
    const padMargin = 38;
    const halfW = viewW * 0.5 - padMargin;
    const halfH = viewH * 0.5 - padMargin;
    if (halfW <= 20 || halfH <= 20) return;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    for (const t of targets) {
      const sx = (t.x - camX) * camZoom + viewW * 0.5;
      const sy = (t.y - camY) * camZoom + viewH * 0.5;
      if (sx >= 32 && sx <= viewW - 32 && sy >= 56 && sy <= viewH - 32) continue;

      const dx = sx - viewW * 0.5;
      const dy = sy - viewH * 0.5;
      const scale = Math.min(halfW / (Math.abs(dx) || 1), halfH / (Math.abs(dy) || 1));
      const ax = viewW * 0.5 + dx * scale;
      const ay = viewH * 0.5 + dy * scale;
      const ang = Math.atan2(dy, dx);
      const distMeters = Math.max(1, Math.round(Math.hypot(t.x - hero.x, t.y - hero.y) / 30));
      const letter = (t.word?.en || '?')[0].toUpperCase();

      ctx.save();
      ctx.translate(ax, ay);

      ctx.save();
      ctx.rotate(ang);
      ctx.fillStyle = '#FFC312';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(8, -9);
      ctx.lineTo(8, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.font = '900 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(letter, 0, -4);
      ctx.fillStyle = '#0284C7';
      ctx.font = '800 9px sans-serif';
      ctx.fillText(`${distMeters}m`, 0, 8);

      ctx.restore();
    }

    ctx.restore();
  }

  function drawVirtualJoystick() {
    if (!input?.getJoystickVisual) return;
    const j = input.getJoystickVisual();
    if (!j || !j.active) return;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.beginPath();
    ctx.arc(j.ox, j.oy, j.radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(248, 250, 252, 0.34)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(j.kx, j.ky, 22, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.9)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    ctx.restore();
  }

  function render() {
    if (viewW <= 0 || viewH <= 0) return;

    const halfW = viewW / (2 * camZoom);
    const halfH = viewH / (2 * camZoom);
    vpLeft = camX - halfW;
    vpRight = camX + halfW;
    vpTop = camY - halfH;
    vpBottom = camY + halfH;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0EA5E9';
    ctx.fillRect(0, 0, viewW, viewH);

    const sx = shakeMag > 0.1 ? randRange(-shakeMag, shakeMag) : 0;
    const sy = shakeMag > 0.1 ? randRange(-shakeMag, shakeMag) : 0;
    ctx.save();
    ctx.translate(viewW * 0.5 + sx, viewH * 0.5 + sy);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-camX, -camY);

    drawIslandWorld();
    drawAimAndLockOn();

    // 翻滚冰径减速圈（地面层）
    for (const ft of frostTrails) {
      if (!isInViewport(ft.x, ft.y, ft.radius + 20)) continue;
      const alpha = clamp(ft.life / ft.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha * 0.72;
      ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ft.x, ft.y, ft.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Y-Sorting 地面实体集合（全部带视口裁剪）
    const drawList = [];
    if (currentMode !== 'blitz') {
      if (isInViewport(base.x, base.y, 160)) {
        drawList.push({ sortY: base.y + 30, fn: drawBaseEntity });
      }
      for (const slot of pads) {
        if (slot.building && isInViewport(slot.pad.x, slot.pad.y, 130)) {
          drawList.push({ sortY: slot.pad.y + 20, fn: () => drawBuildingEntity(slot) });
        }
      }
    }

    for (const dp of decorProps) {
      if (!isInViewport(dp.x, dp.y, 100)) continue;
      drawList.push({
        sortY: dp.y + 18,
        fn: () => {
          drawShadow(dp.x, dp.y + 18, 22, 8);
          const img = assets.props[dp.spriteIdx];
          drawSpriteOrFallback(img, dp.x, dp.y - 6, 62 * dp.scale, false, () => {
            ctx.fillStyle = '#4ADE80';
            ctx.strokeStyle = '#1E293B';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, 18, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          });
        },
      });
    }

    for (const t of dayTargets) {
      if (isInViewport(t.x, t.y, 130)) {
        drawList.push({ sortY: t.y + 18, fn: () => drawDayTargetEntity(t) });
      }
    }
    for (const c of wordCrates) {
      if (isInViewport(c.x, c.y, 120)) {
        drawList.push({ sortY: c.y + 16, fn: () => drawWordCrateEntity(c) });
      }
    }
    for (const d of lootDrops) {
      if (isInViewport(d.x, d.y, 80)) {
        drawList.push({ sortY: d.y + 10, fn: () => drawLootEntity(d) });
      }
    }
    for (const e of enemies) {
      if (isInViewport(e.x, e.y, 140)) {
        drawList.push({ sortY: e.y + e.radius * 0.45, fn: () => drawEnemyEntity(e) });
      }
    }
    drawList.push({ sortY: hero.y + 16, fn: drawHeroEntity });

    drawList.sort((a, b) => a.sortY - b.sortY);
    for (const item of drawList) item.fn();

    // 剑气月牙斩 & 枪口青橙水花弧光
    for (const arc of slashArcs) {
      if (!isInViewport(arc.x, arc.y, 120)) continue;
      const alpha = arc.life / arc.maxLife;
      ctx.save();
      ctx.translate(arc.x, arc.y);
      ctx.rotate(arc.angle);
      ctx.globalAlpha = alpha;
      if (arc.kind === 'muzzle') {
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, arc.radius * 0.85, -0.7, 0.7);
        ctx.stroke();
        ctx.strokeStyle = '#F97316';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, arc.radius * 0.55, -0.55, 0.55);
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 12;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, arc.radius * 0.72, -0.95, 0.95);
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, 0, arc.radius * 0.76, -0.8, 0.8);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 冲击波（零 per-frame gradient，支持彩虹 / 蓝黄超导 / 冰霜裂纹环）
    for (const sw of shockwaves) {
      if (!isInViewport(sw.x, sw.y, sw.maxRadius + 30)) continue;
      const alpha = sw.life / sw.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      if (sw.color === 'rainbow') {
        ctx.lineWidth = 10;
        ctx.strokeStyle = '#38BDF8';
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#FFC312';
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, Math.max(4, sw.radius * 0.92), 0, Math.PI * 2);
        ctx.stroke();
      } else if (sw.color === 'superconduct') {
        ctx.lineWidth = 9;
        ctx.strokeStyle = '#38BDF8';
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, Math.max(4, sw.radius * 0.84), 0, Math.PI * 2);
        ctx.stroke();
      } else if (sw.color === 'frost_crack') {
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#38BDF8';
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#BAE6FD';
        ctx.lineWidth = 2.5;
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2 + 0.3;
          ctx.beginPath();
          ctx.moveTo(sw.x + Math.cos(a) * sw.radius * 0.35, sw.y + Math.sin(a) * sw.radius * 0.35);
          ctx.lineTo(sw.x + Math.cos(a + 0.14) * sw.radius * 0.7, sw.y + Math.sin(a + 0.14) * sw.radius * 0.7);
          ctx.lineTo(sw.x + Math.cos(a) * sw.radius, sw.y + Math.sin(a) * sw.radius);
          ctx.stroke();
        }
      } else {
        ctx.lineWidth = 7;
        ctx.strokeStyle = sw.color;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 高亮分叉锯齿闪电链 + 落雷光环
    for (const bolt of lightningArcs) {
      const alpha = bolt.life / bolt.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      const p1x = bolt.x1 + (bolt.x2 - bolt.x1) * 0.33 + randRange(-14, 14);
      const p1y = bolt.y1 + (bolt.y2 - bolt.y1) * 0.33 + randRange(-14, 14);
      const p2x = bolt.x1 + (bolt.x2 - bolt.x1) * 0.67 + randRange(-14, 14);
      const p2y = bolt.y1 + (bolt.y2 - bolt.y1) * 0.67 + randRange(-14, 14);
      ctx.strokeStyle = bolt.color || '#38BDF8';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(bolt.x1, bolt.y1);
      ctx.lineTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(bolt.x2, bolt.y2);
      ctx.stroke();

      // 侧面分叉电弧
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p1x + randRange(-26, 26), p1y + randRange(-26, 26));
      ctx.moveTo(p2x, p2y);
      ctx.lineTo(p2x + randRange(-24, 24), p2y + randRange(-24, 24));
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(bolt.x1, bolt.y1);
      ctx.lineTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(bolt.x2, bolt.y2);
      ctx.stroke();

      if (bolt.impactRing) {
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(bolt.x2, bolt.y2, 16 + (1 - alpha) * 14, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 穿透激光炮光束
    for (const beam of laserBeams) {
      const alpha = beam.life / beam.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = beam.color || '#38BDF8';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(beam.x1, beam.y1);
      ctx.lineTo(beam.x2, beam.y2);
      ctx.stroke();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
    }

    // 彩墨子弹 / 回旋镖 / 冰霜法球
    for (const p of projectiles) {
      if (!isInViewport(p.x, p.y, 90)) continue;
      ctx.save();
      for (let t = 0; t < p.trail.length; t++) {
        const pt = p.trail[t];
        ctx.globalAlpha = ((t + 1) / (p.trail.length + 1)) * 0.42;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, p.radius * ((t + 1) / p.trail.length) * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (p.kind === 'boomerang') {
        // 橙金风刃旋涡拖尾环 + 旋转绘制 wpn-2.png
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(-(p.spinAngle || 0) * 0.7);
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 0.75);
        ctx.stroke();
        ctx.strokeStyle = '#F97316';
        ctx.beginPath();
        ctx.arc(0, 0, 22, Math.PI, Math.PI * 1.75);
        ctx.stroke();
        ctx.restore();

        ctx.translate(p.x, p.y);
        ctx.rotate(p.spinAngle || 0);
        const bImg = assets.weapons[1];
        if (isImgReady(bImg)) {
          ctx.drawImage(bImg, -21, -21, 42, 42);
        } else {
          ctx.fillStyle = p.color;
          ctx.strokeStyle = '#1E293B';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-14, -10);
          ctx.quadraticCurveTo(6, -18, 16, 0);
          ctx.quadraticCurveTo(4, -4, -12, 12);
          ctx.quadraticCurveTo(-4, 0, -14, -10);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else if (p.kind === 'frost_orb') {
        // 六角冰晶旋转法球
        ctx.translate(p.x, p.y);
        ctx.rotate(p.spinAngle || 0);
        ctx.fillStyle = '#BAE6FD';
        ctx.strokeStyle = '#0284C7';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let k = 0; k < 12; k++) {
          const r = k % 2 === 0 ? p.radius + 3 : p.radius * 0.52;
          const a = (k / 12) * Math.PI * 2;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.38, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(p.x - 2.5, p.y - 2.5, p.radius * 0.34, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 彩墨粒子
    for (const pt of particles) {
      if (!isInViewport(pt.x, pt.y, 60)) continue;
      ctx.save();
      ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawWordBubbles();

    // 飘字
    for (const pp of popups) {
      if (!isInViewport(pp.x, pp.y, 120)) continue;
      ctx.save();
      ctx.globalAlpha = clamp(pp.life / pp.maxLife, 0, 1);
      ctx.font = `900 ${Math.round(18 * pp.scale)}px "Nunito", "PingFang SC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#1E293B';
      ctx.strokeText(pp.text, pp.x, pp.y);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x, pp.y);
      ctx.restore();
    }

    // 视口内轻量氛围粒子（白天 10 片慢飘绿叶，夜晚 14 点柔和闪烁暖金萤火虫，0 渐变分配）
    const isNightGlow = nightAlpha >= 0.22;
    const moteLimit = isNightGlow ? 14 : 10;
    const vpW = Math.max(1, vpRight - vpLeft);
    const vpH = Math.max(1, vpBottom - vpTop);
    for (let i = 0; i < moteLimit; i++) {
      const m = ambientMotes[i];
      const mx = vpLeft + m.u * vpW;
      const my = vpTop + m.v * vpH;
      ctx.save();
      if (isNightGlow) {
        const tw = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(worldTime * 3.4 + m.phase));
        ctx.globalAlpha = tw * 0.32;
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(mx, my, m.size * 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = tw;
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(mx, my, m.size * 0.72, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.translate(mx, my);
        ctx.rotate(Math.sin(worldTime * 1.8 + m.phase) * 0.8 + m.phase);
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = m.color;
        ctx.strokeStyle = '#166534';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, m.size * 1.35, m.size * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore(); // 结束世界空间

    drawNightLightingOverlay();
    drawScreenEdgeArrows();
    drawVirtualJoystick();
  }

  // ---------- 14. 主循环 & 状态同步 ----------
  function loop(timestamp) {
    if (destroyed) return;
    if (!lastTimestamp) lastTimestamp = timestamp;
    const rawDeltaMs = timestamp - lastTimestamp;
    const dt = Math.min(0.05, Math.max(0.001, rawDeltaMs / 1000));
    lastTimestamp = timestamp;

    const frameStart = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
    if (running && !paused) {
      update(dt);
    }
    render();
    const frameEnd = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
    const workMs = Math.max(0.1, frameEnd - frameStart);
    avgFrameMs = avgFrameMs * 0.88 + workMs * 0.12;

    rafId = requestAnimationFrame(loop);
  }

  function getDebugSnapshot() {
    const boss = enemies.find((e) => e.type === 'boss') || null;
    const reloading = hero.reloadTimer > 0;
    const reloadPct =
      reloading && hero.reloadDuration > 0
        ? Math.round(clamp(1 - hero.reloadTimer / hero.reloadDuration, 0, 1) * 100)
        : 0;
    const avgTowerEnergy = getAvgTowerEnergy();
    const wordProgress = wordDirector?.getProgress?.() || state.wordProgress || null;
    const weaponsSpriteLoaded = assets.weapons.length > 0 && assets.weapons.every(isImgReady);

    return {
      running,
      paused,
      mode: currentMode,
      weaponId: currentWeaponId,
      terrainBaked: Boolean(terrainCanvas && terrainReady),
      avgFrameMs: Number(avgFrameMs.toFixed(2)),
      ammo: hero.ammo,
      maxAmmo: hero.maxAmmo,
      reloading,
      reloadPct,
      overloadTimer: Number(hero.overloadTimer.toFixed(2)),
      avgTowerEnergy,
      wordProgress,
      perkPoolSize: PERK_POOL.length,
      weaponsSpriteLoaded,
      activePerks: { ...state.activePerks },
      pendingPerkChoices: state.pendingPerkChoices ? state.pendingPerkChoices.map((c) => ({ ...c })) : null,
      wave: state.wave,
      blitzScore: state.blitzScore,
      cratesCount: wordCrates.length,
      projectileCount: projectiles.length,
      boomerangCount: projectiles.filter((p) => p.kind === 'boomerang').length,
      kills: state.kills,
      towerOverdriveTimer: Number(state.towerOverdriveTimer.toFixed(2)),
      day: state.day,
      phase: state.phase,
      phaseTimer: Number(state.phaseTimer.toFixed(2)),
      wood: state.wood,
      crystal: state.crystal,
      combo: state.combo,
      maxCombo: state.maxCombo,
      ultCharge: state.ultCharge,
      wordsLearnedCount: state.wordsLearnedCount,
      bountyWord: state.bountyWord ? { ...state.bountyWord } : null,
      hero: {
        x: Math.round(hero.x),
        y: Math.round(hero.y),
        hp: Math.round(hero.hp),
        maxHp: hero.maxHp,
        ammo: hero.ammo,
        maxAmmo: hero.maxAmmo,
        reloading,
        reloadPct,
        overloadTimer: Number(hero.overloadTimer.toFixed(2)),
        isDead: hero.isDead,
        respawnTimer: Number(hero.respawnTimer.toFixed(2)),
        rollCooldown: Number(hero.rollCooldown.toFixed(2)),
        invulnTimer: Number(hero.invulnTimer.toFixed(2)),
      },
      base: {
        x: base.x,
        y: base.y,
        hp: Math.round(base.hp),
        maxHp: base.maxHp,
      },
      activePadId: activePad?.pad?.id || null,
      buildings: pads
        .filter((p) => p.building)
        .map((p) => ({ padId: p.pad.id, ...p.building })),
      dayTargets: dayTargets.map((t) => ({
        id: t.id,
        kind: t.kind,
        x: Math.round(t.x),
        y: Math.round(t.y),
        hp: Math.round(t.hp),
        isCorrect: t.isCorrect,
        word: t.word?.en || '',
      })),
      enemies: enemies.map((e) => ({
        id: e.id,
        type: e.type,
        x: Math.round(e.x),
        y: Math.round(e.y),
        hp: Math.round(e.hp),
        maxHp: e.maxHp,
        slowed: e.slowTimer > 0,
        shieldBroken: Boolean(e.shieldBroken),
      })),
      boss: boss
        ? {
            x: Math.round(boss.x),
            y: Math.round(boss.y),
            hp: Math.round(boss.hp),
            maxHp: boss.maxHp,
            charging: boss.slamCharge > 0,
          }
        : null,
      canvas: {
        width: canvas.width,
        height: canvas.height,
        viewW,
        viewH,
        dpr,
        camZoom: Number(camZoom.toFixed(3)),
      },
      assetsLoaded: {
        loaded: loadedAssetCount,
        total: totalAssetCount,
      },
    };
  }

  function emitStateChange(immediate = false) {
    if (!callbacks.onStateChange) return;
    if (immediate) hudSyncTimer = 0;
    const boss = enemies.find((e) => e.type === 'boss') || null;
    const reloading = hero.reloadTimer > 0;
    const reloadPct =
      reloading && hero.reloadDuration > 0
        ? Math.round(clamp(1 - hero.reloadTimer / hero.reloadDuration, 0, 1) * 100)
        : 0;
    const avgTowerEnergy = getAvgTowerEnergy();
    const wordProgress = wordDirector?.getProgress?.() || state.wordProgress || null;
    const weaponsSpriteLoaded = assets.weapons.length > 0 && assets.weapons.every(isImgReady);

    callbacks.onStateChange({
      running,
      paused,
      mode: currentMode,
      weaponId: currentWeaponId,
      ammo: hero.ammo,
      maxAmmo: hero.maxAmmo,
      reloading,
      reloadPct,
      overloadTimer: Number(hero.overloadTimer.toFixed(2)),
      avgTowerEnergy,
      wordProgress,
      perkPoolSize: PERK_POOL.length,
      weaponsSpriteLoaded,
      wave: state.wave,
      blitzScore: state.blitzScore,
      kills: state.kills,
      cratesCount: wordCrates.length,
      towerOverdriveTimer: Number(state.towerOverdriveTimer.toFixed(1)),
      activePerks: { ...state.activePerks },
      pendingPerkChoices: state.pendingPerkChoices ? [...state.pendingPerkChoices] : null,
      day: state.day,
      totalDays: currentMode === 'classic' ? WORLD_CONFIG.totalDays : 0,
      phase: state.phase,
      phaseTimer: Math.max(0, Math.ceil(state.phaseTimer)),
      wood: state.wood,
      crystal: state.crystal,
      combo: state.combo,
      maxCombo: state.maxCombo,
      ultCharge: state.ultCharge,
      wordsLearnedCount: state.wordsLearnedCount,
      bountyWord: state.bountyWord,
      heroHp: Math.round(hero.hp),
      heroMaxHp: hero.maxHp,
      heroDead: hero.isDead,
      heroRespawn: Math.ceil(hero.respawnTimer),
      rollCooldown: hero.rollCooldown,
      baseHp: Math.round(base.hp),
      baseMaxHp: base.maxHp,
      enemyCount: enemies.length,
      boss: boss ? { name: boss.name, hp: Math.round(boss.hp), maxHp: boss.maxHp } : null,
    });
  }

  // ---------- 15. 公共接口与测试调试钩子 ----------
  function start(opts = {}) {
    currentOpts = { ...opts };
    currentDiff = DIFFICULTIES[opts.difficulty] || DIFFICULTIES.standard;
    currentMode = opts.mode === 'endless' || opts.mode === 'blitz' ? opts.mode : 'classic';
    currentWeaponId = WEAPON_MAP.has(opts.weaponId) ? opts.weaponId : 'blaster';

    notifiedExpandedUnits = new Set();
    wordDirector =
      typeof memory?.createSessionWordDirector === 'function'
        ? memory.createSessionWordDirector(opts.unitScope || 'all')
        : null;

    state.day = 1;
    state.wave = 1;
    state.phase = currentMode === 'blitz' ? 'blitz' : 'day';
    state.phaseTimer =
      currentMode === 'blitz' ? 120 : currentMode === 'endless' ? 18 : currentDiff.daySec;
    state.wood = currentDiff.startWood;
    state.crystal = currentDiff.startCrystal;
    state.combo = 0;
    state.maxCombo = 0;
    state.ultCharge = 0;
    state.wordsLearnedCount = 0;
    state.dayWordsCorrect = 0;
    state.buildingsBuilt = 0;
    state.kills = 0;
    state.blitzScore = 0;
    state.recentMasteredWord = '';
    state.wordProgress = wordDirector?.getProgress?.() || null;
    state.recentWordIds = [];
    state.lastPadSignature = '';
    state.activePerks = {};
    state.pendingPerkChoices = null;
    state.perkAnswerCounter = 0;
    state.vampKillCounter = 0;
    state.towerOverdriveTimer = 0;

    base.hp = WORLD_CONFIG.baseMaxHp;
    base.maxHp = WORLD_CONFIG.baseMaxHp;
    base.flashTimer = 0;
    base.squashX = 1;
    base.squashY = 1;
    base.tilt = 0;

    hero.x = WORLD_CONFIG.baseX;
    hero.y = currentMode === 'blitz' ? WORLD_CONFIG.baseY : WORLD_CONFIG.baseY + 115;
    hero.hp = WORLD_CONFIG.heroMaxHp;
    hero.maxHp = WORLD_CONFIG.heroMaxHp;
    hero.facing = 1;
    hero.aimAngle = 0;
    hero.fireTimer = 0;
    hero.actionTimer = 0;
    hero.weaponRecoil = 0;
    hero.maxAmmo = getHeroMaxAmmo();
    hero.ammo = hero.maxAmmo;
    hero.reloadTimer = 0;
    hero.reloadDuration = getHeroReloadDuration();
    hero.overloadTimer = 0;
    hero.isDead = false;
    hero.respawnTimer = 0;
    hero.rollTimer = 0;
    hero.rollCooldown = 0;
    hero.invulnTimer = 0.5;
    hero.afterimages = [];
    hero.squashX = 1;
    hero.squashY = 1;
    hero.tilt = 0;
    hero.dustTimer = 0;

    pads = BUILD_PADS.map((pad) => ({ pad, building: null }));
    activePad = null;
    enemies = [];
    wordCrates = [];
    fishDrones = [];
    lootDrops = [];
    projectiles = [];
    frostTrails = [];
    slashArcs = [];
    shockwaves = [];
    lightningArcs = [];
    laserBeams = [];
    particles = [];
    popups = [];
    nightAlpha = 0;

    waveCtrl.spawnTimer = 1.0;
    waveCtrl.spawnInterval = 2.0;
    waveCtrl.spawnedCount = 0;
    waveCtrl.bossSpawned = false;
    waveCtrl.bossDefeated = false;
    waveCtrl.crateTimer = 4.5;

    resize();
    if (!terrainReady) bakeIslandTerrain();
    camX = hero.x;
    camY = hero.y;
    spawnDayTargetsForBounty();
    updateActivePad(true);

    running = true;
    paused = false;
    lastTimestamp = 0;
    try {
      audio?.setBgmPhase?.('day');
    } catch {
      // ignore
    }
    if (!rafId && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(loop);
    }

    const bannerTitle =
      currentMode === 'blitz'
        ? '⚡ 极速单词突袭 · 120s!'
        : currentMode === 'endless'
          ? '♾️ 无尽割草 · 第 1 波整备!'
          : '第 1 天 · 阳光海岛启程！';
    const bannerSub =
      currentMode === 'blitz'
        ? '走位砍对 4 个悬赏词怪叠连击高分 + 三选一强化！'
        : '砍对悬赏单词树/矿石收集资源，建造风车与炮塔守夜！';

    callbacks.onPhaseBanner?.({
      day: 1,
      wave: 1,
      mode: currentMode,
      phase: state.phase,
      title: bannerTitle,
      subtitle: bannerSub,
    });
    emitStateChange(true);
  }

  function stop() {
    running = false;
    paused = false;
    if (rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
    }
    rafId = 0;
    emitStateChange(true);
  }

  function pause(flag) {
    paused = Boolean(flag);
    emitStateChange(true);
  }

  function skipDayToNight() {
    if (!running || state.phase !== 'day') return false;
    const hasLowEnergyTower = pads.some((slot) => {
      const b = slot.building;
      if (!b || (b.type !== 'turret' && b.type !== 'frost')) return false;
      const maxE = b.maxEnergy || getTowerMaxEnergy();
      const curE = typeof b.energy === 'number' ? b.energy : maxE;
      return curE < maxE * 0.85;
    });
    if (state.dayWordsCorrect < 1 && hasLowEnergyTower) {
      callbacks.onToast?.('先找对 1 个单词给炮塔充满词能再迎战吧！', 'warn');
      safeSfx('error', { volume: 0.45 });
      return false;
    }
    enterNightPhase();
    return true;
  }

  function speakCurrentWord() {
    if (!state.bountyWord?.en) return false;
    try {
      audio?.speakWord?.(state.bountyWord.en);
    } catch {
      // ignore
    }
    return true;
  }

  function debugForcePhase(day, phase) {
    const maxD = currentMode === 'classic' ? WORLD_CONFIG.totalDays : 99;
    const d = clamp(Number(day) || 1, 1, maxD);
    state.day = d;
    state.wave = d;
    running = true;
    paused = false;
    if (phase === 'night') {
      enterNightPhase();
      nightAlpha = 0.45;
      const isBoss = (currentMode === 'classic' && d === 3) || (currentMode === 'endless' && d % 3 === 0);
      if (isBoss && !waveCtrl.bossSpawned) {
        waveCtrl.bossSpawned = true;
        spawnEnemy('boss', base.x + 340, base.y - 25);
        if (currentMode === 'endless' && d >= 6 && d % 3 === 0) {
          spawnEnemy('boss', base.x - 340, base.y + 25);
        }
        spawnEnemy('slime', base.x + 290, base.y + 85);
        spawnEnemy('imp', base.x - 310, base.y - 70);
        spawnEnemy('slime', base.x - 280, base.y + 95);
      } else if (!isBoss) {
        spawnEnemy('slime', base.x + 320, base.y + 40);
        spawnEnemy('slime', base.x - 320, base.y - 40);
      }
      if (wordCrates.length === 0) spawnNightWordCrates();
    } else if (phase === 'blitz') {
      currentMode = 'blitz';
      state.phase = 'blitz';
      state.phaseTimer = 120;
      spawnDayTargetsForBounty();
    } else {
      enterDayPhase(d);
    }
    if (!rafId && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(loop);
    }
    return getDebugSnapshot();
  }

  function debugTeleport(x, y) {
    const cl = clampToIsland(Number(x) || base.x, Number(y) || base.y, hero.radius);
    hero.x = cl.x;
    hero.y = cl.y;
    camX = hero.x;
    camY = hero.y;
    updateActivePad(true);
    emitStateChange(true);
    return { x: hero.x, y: hero.y, activePadId: activePad?.pad?.id || null };
  }

  function debugHitTarget(kind = 'correct') {
    if (kind === 'correct') {
      const target = dayTargets.find((t) => t.isCorrect);
      if (target) {
        damageDayTarget(target, 999);
        return true;
      }
      const crate = wordCrates.find((c) => c.isCorrect);
      if (crate) {
        damageWordCrate(crate, 999);
        return true;
      }
      return false;
    }
    if (kind === 'wrong') {
      const target = dayTargets.find((t) => !t.isCorrect);
      if (target) {
        damageDayTarget(target, 999);
        return true;
      }
      const crate = wordCrates.find((c) => !c.isCorrect);
      if (crate) {
        damageWordCrate(crate, 999);
        return true;
      }
      return false;
    }
    if (kind === 'crate') {
      const crate = wordCrates.find((c) => c.isCorrect) || wordCrates[0];
      if (crate) {
        damageWordCrate(crate, 999);
        return true;
      }
      return false;
    }
    if (kind === 'boss') {
      const boss = enemies.find((e) => e.type === 'boss');
      if (boss) {
        damageEnemy(boss, Math.ceil(boss.maxHp * 0.55), true);
        return true;
      }
      return false;
    }
    if (kind === 'enemy') {
      const enemy = enemies[0];
      if (enemy) {
        damageEnemy(enemy, 999, true);
        return true;
      }
      return false;
    }
    return false;
  }

  function debugTriggerPerkChoice(reason = 'debug') {
    return triggerPerkChoice(reason);
  }

  function debugStep(dt = 0.016) {
    if (running && !paused) {
      update(dt);
    }
    render();
    return getDebugSnapshot();
  }

  function destroy() {
    destroyed = true;
    stop();
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('resize', resize);
    }
    resizeObserver?.disconnect();
    resizeObserver = null;
  }

  return {
    start,
    stop,
    pause,
    destroy,
    resize,
    skipDayToNight,
    buildAtActivePad,
    upgradeActivePad,
    repairActivePad,
    demolishActivePad,
    selectPerk,
    triggerRollOrUlt,
    speakCurrentWord,
    getDebugSnapshot,
    debugForcePhase,
    debugTeleport,
    debugHitTarget,
    debugTriggerPerkChoice,
    debugStep,
  };
}

  return { createGameEngine };
  })();

  // ==================== js/main.js ====================
  const __main = (function () {
  const { SUBJECT_PACKS, DIFFICULTIES, BUILDINGS, WORLD_CONFIG, GAME_MODES, HERO_WEAPONS, PERK_POOL } = __catalog;
  const { loadProfile, saveProfile, getUnits, getWordById, pickBountyWord, pickDistractors, recordReview, getWrongWords, removeWrongWord, clearWrongWords, recordRunSummary, getStats, getTrickyParts, createSessionWordDirector } = __memory;
  const { WORD_AUDIO_MAP, audio } = __audio;
  const { createInputManager } = __input;
  const { createGameEngine } = __engine;
/**
 * 《小鱼岛守卫战 · Word Knight》v3.0 UI 壳层与引擎编排主入口 (纯 ESM)
 * - Switch 亮色阳光暖云大厅（3 模式 × 4 手绘武器 × 学科单元难度）
 * - 100dvh 战斗舞台 + 磨砂 HUD（弹药匣/炮塔词能/活水词库进度）+ 20 肉鸽词条三选一 + Lv3 分支进化 + 15 分钟护眼提醒
 * - 全端响应式：桌面 1280×800 / iPad 1024×768 / 手机横屏 844×390 / 手机竖屏 390×844
 * - 全局调试钩子 window.__xiaoyuDebug
 */






const memoryBridge = {
  loadProfile,
  saveProfile,
  getUnits,
  getWordById,
  pickBountyWord,
  pickDistractors,
  recordReview,
  getWrongWords,
  removeWrongWord,
  clearWrongWords,
  recordRunSummary,
  getStats,
  getTrickyParts,
  createSessionWordDirector,
};

const WOOD_ICO_HTML =
  '<svg class="ico-wood" viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="4" width="13" height="8" rx="2.5" fill="#D97706" stroke="#1E293B" stroke-width="1.4"/><line x1="4.5" y1="6.8" x2="11.5" y2="6.8" stroke="#FEF3C7" stroke-width="1.2" stroke-linecap="round"/><line x1="5.5" y1="9.2" x2="10.5" y2="9.2" stroke="#92400E" stroke-width="1.2" stroke-linecap="round"/></svg>';

const PERK_MAP = new Map(PERK_POOL.map((p) => [p.id, p]));
const MODE_MAP = new Map(GAME_MODES.map((m) => [m.id, m]));
const WEAPON_MAP = new Map(HERO_WEAPONS.map((w) => [w.id, w]));

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined && text !== null) el.textContent = String(text);
  return el;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderTrickyWordHtml(en, tricky) {
  const parts = getTrickyParts(en, tricky);
  if (!parts || !parts.highlight) {
    return escapeHtml(en);
  }
  return `${escapeHtml(parts.prefix)}<mark class="tricky-hl">${escapeHtml(parts.highlight)}</mark>${escapeHtml(parts.suffix)}`;
}

function formatSecClock(totalSec) {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = String(Math.floor(safe / 60)).padStart(2, '0');
  const s = String(safe % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function isTouchPreferred() {
  if (typeof window === 'undefined') return false;
  const smallViewport = window.innerWidth <= 1024;
  const coarsePointer = Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  const hasTouchPoints = (navigator.maxTouchPoints || 0) > 0;
  return smallViewport || coarsePointer || hasTouchPoints;
}

function bootApp() {
  const els = {
    screenLobby: document.getElementById('screen-lobby'),
    screenPlay: document.getElementById('screen-play'),
    canvasStage: document.getElementById('canvas-stage'),
    canvas: document.getElementById('game-canvas'),

    // 大厅
    statToday: document.getElementById('stat-today'),
    statWrong: document.getElementById('stat-wrong'),
    statCoins: document.getElementById('stat-coins'),
    statEndless: document.getElementById('stat-endless'),
    statBlitz: document.getElementById('stat-blitz'),
    btnLobbyMute: document.getElementById('btn-lobby-mute'),
    btnLobbyBgm: document.getElementById('btn-lobby-bgm'),
    heroModeTag: document.getElementById('hero-mode-tag'),
    heroWeaponBadge: document.getElementById('hero-weapon-badge'),
    heroWeaponThumb: document.getElementById('hero-weapon-thumb'),
    heroLoadoutTxt: document.getElementById('hero-loadout-txt'),
    heroLoadoutDesc: document.getElementById('hero-loadout-desc'),
    modeSelector: document.getElementById('mode-selector'),
    weaponSelector: document.getElementById('weapon-selector'),
    subjectPacks: document.getElementById('subject-packs'),
    unitSelector: document.getElementById('unit-selector'),
    unitWordSummary: document.getElementById('unit-word-summary'),
    difficultySelector: document.getElementById('difficulty-selector'),
    btnOpenWrong: document.getElementById('btn-open-wrong'),
    lobbyWrongBadge: document.getElementById('lobby-wrong-badge'),
    btnStartGame: document.getElementById('btn-start-game'),

    // 战斗 HUD
    hudDayBadge: document.getElementById('hud-day-badge'),
    hudPhaseBadge: document.getElementById('hud-phase-badge'),
    hudTimer: document.getElementById('hud-timer'),
    btnSkipDay: document.getElementById('btn-skip-day'),
    hudBaseItem: document.getElementById('hud-base-item'),
    hudBaseBar: document.getElementById('hud-base-bar'),
    hudBaseTxt: document.getElementById('hud-base-txt'),
    hudHeroItem: document.getElementById('hud-hero-item'),
    hudHeroBar: document.getElementById('hud-hero-bar'),
    hudHeroTxt: document.getElementById('hud-hero-txt'),
    hudWoodPill: document.getElementById('hud-wood-pill'),
    hudWood: document.getElementById('hud-wood'),
    hudCrystalPill: document.getElementById('hud-crystal-pill'),
    hudCrystal: document.getElementById('hud-crystal'),
    hudBlitzScorePill: document.getElementById('hud-blitz-score-pill'),
    hudBlitzScore: document.getElementById('hud-blitz-score'),
    hudComboPill: document.getElementById('hud-combo-pill'),
    hudCombo: document.getElementById('hud-combo'),
    hudAmmoPill: document.getElementById('hud-ammo-pill'),
    hudTowerEnergyPill: document.getElementById('hud-tower-energy-pill'),
    hudWordProgress: document.getElementById('hud-word-progress'),

    hudBountyPanel: document.getElementById('hud-bounty-panel'),
    bountyZh: document.getElementById('bounty-zh'),
    bountyEmoji: document.getElementById('bounty-emoji'),
    bountyPhonetic: document.getElementById('bounty-phonetic'),
    bountyComboTag: document.getElementById('bounty-combo-tag'),
    btnSpeakWord: document.getElementById('btn-speak-word'),
    wrongFeedbackBanner: document.getElementById('wrong-feedback-banner'),
    wrongFeedbackText: document.getElementById('wrong-feedback-text'),

    hudNightPanel: document.getElementById('hud-night-panel'),
    nightWaveTitle: document.getElementById('night-wave-title'),
    hudEnemiesLeft: document.getElementById('hud-enemies-left'),
    nightCrateBanner: document.getElementById('night-crate-banner'),
    nightCrateZh: document.getElementById('night-crate-zh'),
    btnNightCrateSpeak: document.getElementById('btn-night-crate-speak'),
    bossHpWrap: document.getElementById('boss-hp-wrap'),
    bossHpTxt: document.getElementById('boss-hp-txt'),
    bossHpBar: document.getElementById('boss-hp-bar'),

    hudPerksStrip: document.getElementById('hud-perks-strip'),

    playEyecareTimer: document.getElementById('play-eyecare-timer'),
    btnPlayMute: document.getElementById('btn-play-mute'),
    btnPlayBgm: document.getElementById('btn-play-bgm'),
    btnToggleTouch: document.getElementById('btn-toggle-touch'),
    btnBackLobby: document.getElementById('btn-back-lobby'),
    eyecareBanner: document.getElementById('eyecare-banner'),
    btnDismissEyecare: document.getElementById('btn-dismiss-eyecare'),
    playToast: document.getElementById('play-toast'),

    // 底部建造栏
    buildBar: document.getElementById('build-bar'),
    buildPadName: document.getElementById('build-pad-name'),
    buildPadStatus: document.getElementById('build-pad-status'),
    buildOptions: document.getElementById('build-options'),
    buildExisting: document.getElementById('build-existing'),
    existingName: document.getElementById('existing-name'),
    existingHpBar: document.getElementById('existing-hp-bar'),
    existingHpTxt: document.getElementById('existing-hp-txt'),
    btnPadUpgrade: document.getElementById('btn-pad-upgrade'),
    upgradeBtnLabel: document.getElementById('upgrade-btn-label'),
    btnPadBranchA: document.getElementById('btn-pad-branch-a'),
    branchALabel: document.getElementById('branch-a-label'),
    btnPadBranchB: document.getElementById('btn-pad-branch-b'),
    branchBLabel: document.getElementById('branch-b-label'),
    btnPadRepair: document.getElementById('btn-pad-repair'),
    repairBtnLabel: document.getElementById('repair-btn-label'),
    btnPadDemolish: document.getElementById('btn-pad-demolish'),

    // 触控按键区
    touchControls: document.getElementById('touch-controls'),
    touchJoystick: document.getElementById('touch-joystick'),
    joystickThumb: document.getElementById('joystick-thumb'),
    btnTouchAttack: document.getElementById('btn-touch-attack'),
    btnTouchRoll: document.getElementById('btn-touch-roll'),
    touchRollPct: document.getElementById('touch-roll-pct'),
    btnTouchBuild: document.getElementById('btn-touch-build'),
    touchBuildLbl: document.getElementById('touch-build-lbl'),
    btnTouchSpeak: document.getElementById('btn-touch-speak'),

    // 弹窗
    modalWrong: document.getElementById('modal-wrong'),
    wrongModalList: document.getElementById('wrong-modal-list'),
    btnCloseWrong: document.getElementById('btn-close-wrong'),
    btnCloseWrongFoot: document.getElementById('btn-close-wrong-foot'),
    btnClearWrong: document.getElementById('btn-clear-wrong'),

    modalPerk: document.getElementById('modal-perk'),
    perkModalTitle: document.getElementById('perk-modal-title'),
    perkModalSub: document.getElementById('perk-modal-sub'),
    perkCardsGrid: document.getElementById('perk-cards-grid'),

    modalResult: document.getElementById('modal-result'),
    resultStars: document.getElementById('result-stars'),
    modalResultTitle: document.getElementById('modal-result-title'),
    resultSubtitle: document.getElementById('result-subtitle'),
    resultModeBanner: document.getElementById('result-mode-banner'),
    resKills: document.getElementById('res-kills'),
    resWords: document.getElementById('res-words'),
    resCombo: document.getElementById('res-combo'),
    resCoins: document.getElementById('res-coins'),
    resultWrongList: document.getElementById('result-wrong-list'),
    btnResultLobby: document.getElementById('btn-result-lobby'),
    btnResultRetry: document.getElementById('btn-result-retry'),
  };

  const profile = loadProfile();
  const appState = {
    gameMode: MODE_MAP.has(profile.gameMode) ? profile.gameMode : 'classic',
    weaponId: WEAPON_MAP.has(profile.weaponId) ? profile.weaponId : 'blaster',
    subjectId: 'en-g3',
    unitScope: profile.unitScope || 'all',
    difficulty: DIFFICULTIES[profile.difficulty] ? profile.difficulty : 'standard',
    currentBountyWord: null,
    activePad: null,
    activeBranchIds: null,
    perkChoices: [],
    lastPerkStripSig: '',
    hudState: {
      mode: MODE_MAP.has(profile.gameMode) ? profile.gameMode : 'classic',
      weaponId: WEAPON_MAP.has(profile.weaponId) ? profile.weaponId : 'blaster',
      day: 1,
      wave: 1,
      totalDays: WORLD_CONFIG.totalDays,
      phase: 'day',
      wood: 0,
      crystal: 0,
      blitzScore: 0,
      cratesCount: 0,
      ammo: 18,
      maxAmmo: 18,
      towerEnergy: 100,
      towerEnergyMax: 100,
      wordProgress: null,
      activePerks: {},
    },
    inPlay: false,
    touchManualOverride: null,
    eyeCareSeconds: 0,
    eyeCareWarned: false,
    sessionWrongIds: [],
    sessionKills: 0,
    prevEnemyCount: 0,
    prevPhase: 'day',
    lastSpeakCount: audio.getDebugState().speakCount || 0,
    speakPulseTimer: null,
    toastTimer: null,
    wrongFeedbackTimer: null,
    eyeCareInterval: null,
  };

  // 初始化音频静音与 BGM 偏好（静默不发声）
  audio.setMuted(Boolean(profile.soundMuted));
  audio.setBgmEnabled(Boolean(profile.bgmOn));

  let inputManager = null;
  let engine = null;

  function persistPrefs() {
    const latest = loadProfile();
    latest.gameMode = appState.gameMode;
    latest.weaponId = appState.weaponId;
    latest.unitScope = appState.unitScope;
    latest.difficulty = appState.difficulty;
    latest.soundMuted = audio.isMuted();
    latest.bgmOn = audio.isBgmOn();
    saveProfile(latest);
  }

  function syncAudioButtons() {
    const isMuted = audio.isMuted();
    const isBgm = audio.isBgmOn();

    [els.btnLobbyMute, els.btnPlayMute].forEach((btn) => {
      if (!btn) return;
      btn.classList.toggle('is-off', isMuted);
      btn.setAttribute('aria-pressed', String(!isMuted));
      if (btn === els.btnPlayMute) {
        btn.textContent = isMuted ? '🔇' : '🔊';
      } else {
        const ico = btn.querySelector('.chip-ico');
        if (ico) ico.textContent = isMuted ? '🔇' : '🔊';
      }
    });

    [els.btnLobbyBgm, els.btnPlayBgm].forEach((btn) => {
      if (!btn) return;
      btn.classList.toggle('is-off', !isBgm);
      btn.setAttribute('aria-pressed', String(isBgm));
    });
  }

  function refreshLobbyStats() {
    const stats = getStats();
    if (els.statToday) els.statToday.textContent = String(stats.todayPracticed || 0);
    if (els.statWrong) els.statWrong.textContent = String(stats.wrongCount || 0);
    if (els.statCoins) els.statCoins.textContent = String(stats.coins || 0);
    if (els.statEndless) els.statEndless.textContent = `${stats.bestEndlessWave || 0}波`;
    if (els.statBlitz) els.statBlitz.textContent = `${stats.bestBlitzScore || 0}分`;
    if (els.lobbyWrongBadge) {
      const count = stats.wrongCount || 0;
      els.lobbyWrongBadge.textContent = String(count);
      els.lobbyWrongBadge.classList.toggle('hidden', count <= 0);
    }
    renderModeSelector(stats);
  }

  function syncHeroLoadoutPreview() {
    const modeObj = MODE_MAP.get(appState.gameMode) || GAME_MODES[0];
    const weaponObj = WEAPON_MAP.get(appState.weaponId) || HERO_WEAPONS[0];
    if (els.heroModeTag) {
      els.heroModeTag.textContent = `${modeObj.icon} ${modeObj.name}`;
    }
    if (els.heroWeaponThumb) {
      els.heroWeaponThumb.src = weaponObj.sprite || 'assets/sprites/weapons/wpn-1.png';
      els.heroWeaponThumb.alt = weaponObj.name;
    }
    if (els.heroWeaponBadge?.animate) {
      els.heroWeaponBadge.animate(
        [{ transform: 'scale(0.86)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }],
        { duration: 220, easing: 'ease-out' }
      );
    }
    if (els.heroLoadoutTxt) {
      els.heroLoadoutTxt.textContent = `${modeObj.icon} ${modeObj.name} × ${weaponObj.icon} ${weaponObj.name}`;
    }
    if (els.heroLoadoutDesc) {
      els.heroLoadoutDesc.textContent = `${weaponObj.desc} · ${modeObj.desc}`;
    }
  }

  function showToast(msg, tone = 'info') {
    if (!els.playToast || !msg) return;
    els.playToast.textContent = String(msg);
    els.playToast.className = `play-toast tone-${tone}`;
    clearTimeout(appState.toastTimer);
    appState.toastTimer = setTimeout(() => {
      els.playToast.classList.add('hidden');
    }, 2400);
  }

  function pulseSpeakButtons() {
    [els.btnSpeakWord, els.btnTouchSpeak, els.btnNightCrateSpeak].forEach((btn) => {
      if (btn) btn.classList.add('is-speaking');
    });
    clearTimeout(appState.speakPulseTimer);
    appState.speakPulseTimer = setTimeout(() => {
      [els.btnSpeakWord, els.btnTouchSpeak, els.btnNightCrateSpeak].forEach((btn) => {
        if (btn) btn.classList.remove('is-speaking');
      });
    }, 850);
  }

  function renderModeSelector(statsOverride = null) {
    if (!els.modeSelector) return;
    const stats = statsOverride || getStats();
    els.modeSelector.innerHTML = '';

    for (const mode of GAME_MODES) {
      const btn = createEl('button', 'mode-card');
      btn.type = 'button';
      btn.dataset.modeId = mode.id;
      btn.classList.toggle('active', appState.gameMode === mode.id);
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(appState.gameMode === mode.id));

      let recordBadge = mode.badge;
      if (mode.id === 'classic' && stats.bestStars > 0) {
        recordBadge = `${'⭐'.repeat(stats.bestStars)}`;
      } else if (mode.id === 'endless' && stats.bestEndlessWave > 0) {
        recordBadge = `最高第${stats.bestEndlessWave}波`;
      } else if (mode.id === 'blitz' && stats.bestBlitzScore > 0) {
        recordBadge = `最高${stats.bestBlitzScore}分`;
      }

      const head = createEl('div', 'mode-head');
      head.appendChild(createEl('span', 'mode-name', `${mode.icon} ${mode.name}`));
      head.appendChild(createEl('span', 'mode-record-badge', recordBadge));
      btn.appendChild(head);
      btn.appendChild(createEl('span', 'mode-desc', mode.desc));

      btn.addEventListener('click', () => {
        audio.unlock?.();
        audio.playSfx?.('click');
        selectMode(mode.id);
      });

      els.modeSelector.appendChild(btn);
    }
  }

  function renderWeaponSelector() {
    if (!els.weaponSelector) return;
    els.weaponSelector.innerHTML = '';

    for (const w of HERO_WEAPONS) {
      const btn = createEl('button', 'weapon-card');
      btn.type = 'button';
      btn.dataset.weaponId = w.id;
      btn.title = w.desc;
      btn.classList.toggle('active', appState.weaponId === w.id);
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(appState.weaponId === w.id));

      const head = createEl('div', 'weapon-head');
      const thumb = createEl('img', 'weapon-thumb');
      thumb.src = w.sprite || 'assets/sprites/weapons/wpn-1.png';
      thumb.alt = w.name;
      thumb.width = 42;
      thumb.height = 42;
      head.appendChild(thumb);
      head.appendChild(createEl('span', 'weapon-name', w.name));
      btn.appendChild(head);

      const badges = createEl('div', 'weapon-badges');
      badges.appendChild(createEl('span', 'weapon-tag', w.tag));
      badges.appendChild(createEl('span', 'weapon-mag', `💧${w.magSize || 12}发`));
      btn.appendChild(badges);

      btn.addEventListener('click', () => {
        audio.unlock?.();
        audio.playSfx?.('click');
        selectWeapon(w.id);
      });

      els.weaponSelector.appendChild(btn);
    }
  }

  function selectMode(modeId) {
    if (!MODE_MAP.has(modeId)) return false;
    appState.gameMode = modeId;
    persistPrefs();
    renderModeSelector();
    syncHeroLoadoutPreview();
    return true;
  }

  function selectWeapon(weaponId) {
    if (!WEAPON_MAP.has(weaponId)) return false;
    appState.weaponId = weaponId;
    persistPrefs();
    renderWeaponSelector();
    syncHeroLoadoutPreview();
    return true;
  }

  function renderSubjectPacks() {
    if (!els.subjectPacks) return;
    els.subjectPacks.innerHTML = '';
    for (const pack of SUBJECT_PACKS) {
      const btn = createEl('button', 'subject-card');
      btn.type = 'button';
      if (pack.ready) {
        btn.classList.add('is-ready');
        if (appState.subjectId === pack.id) btn.classList.add('active');
      } else {
        btn.classList.add('is-locked');
      }
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(appState.subjectId === pack.id));

      const top = createEl('div', 'subject-top');
      const shortGrade = pack.id === 'en-g3' ? '三年级' : pack.grade.replace(/（.*?）/g, '');
      top.appendChild(createEl('span', 'subject-name', `${pack.subject} · ${shortGrade}`));
      top.appendChild(createEl('span', 'subject-badge', pack.badge));
      btn.appendChild(top);
      btn.appendChild(createEl('span', 'subject-grade', pack.label));

      btn.addEventListener('click', () => {
        audio.unlock?.();
        audio.playSfx?.('click');
        if (!pack.ready) {
          btn.animate(
            [{ transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'translateX(0)' }],
            { duration: 220 }
          );
          return;
        }
        appState.subjectId = pack.id;
        renderSubjectPacks();
      });

      els.subjectPacks.appendChild(btn);
    }
  }

  function renderUnitSelector() {
    if (!els.unitSelector) return;
    els.unitSelector.innerHTML = '';
    const units = getUnits();

    const makeChip = (id, label, sub, wordCount) => {
      const btn = createEl('button', 'unit-chip');
      btn.type = 'button';
      btn.dataset.unitId = id;
      btn.classList.toggle('active', appState.unitScope === id);
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(appState.unitScope === id));
      btn.appendChild(createEl('span', '', label));
      if (sub) btn.appendChild(createEl('span', 'unit-chip-sub', sub));

      btn.addEventListener('click', () => {
        audio.unlock?.();
        audio.playSfx?.('click');
        appState.unitScope = id;
        persistPrefs();
        renderUnitSelector();
      });
      return { btn, wordCount };
    };

    const totalCount = units.reduce((acc, u) => acc + (u.words?.length || 0), 0);
    const allChip = makeChip('all', '🌟 全部单元', `${totalCount}词`, totalCount);
    els.unitSelector.appendChild(allChip.btn);

    let activeText = `全部 ${totalCount} 词`;
    for (let i = 0; i < units.length; i++) {
      const u = units[i];
      const uCount = u.words?.length || 0;
      const chipLabel = `${u.icon || '📘'} ${u.unitLabel || `Unit ${i + 1}`}`;
      const chipSub = `${u.title || ''} (${uCount})`;
      const { btn } = makeChip(u.id, chipLabel, chipSub, uCount);
      if (appState.unitScope === u.id) {
        activeText = `${u.gradeLabel || ''} ${u.unitLabel} · ${u.title}（${uCount}词）`;
      }
      els.unitSelector.appendChild(btn);
    }

    if (els.unitWordSummary) {
      els.unitWordSummary.textContent = `已选：${activeText}`;
    }
  }

  function renderDifficultySelector() {
    if (!els.difficultySelector) return;
    els.difficultySelector.innerHTML = '';
    for (const diff of Object.values(DIFFICULTIES)) {
      const btn = createEl('button', 'diff-card');
      btn.type = 'button';
      btn.dataset.difficulty = diff.id;
      btn.classList.toggle('active', appState.difficulty === diff.id);
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(appState.difficulty === diff.id));

      const head = createEl('div', 'diff-head');
      head.appendChild(createEl('span', 'diff-name', diff.name));
      head.appendChild(createEl('span', 'diff-tag', diff.tag));
      btn.appendChild(head);
      btn.appendChild(
        createEl('span', 'diff-desc', `白 ${diff.daySec}s / 夜 ${diff.nightSec}s · ${diff.rewardMult}x星币`)
      );

      btn.addEventListener('click', () => {
        audio.unlock?.();
        audio.playSfx?.('click');
        appState.difficulty = diff.id;
        persistPrefs();
        renderDifficultySelector();
      });

      els.difficultySelector.appendChild(btn);
    }
  }

  function renderWrongModalList() {
    if (!els.wrongModalList) return;
    const wrongWords = getWrongWords();
    els.wrongModalList.innerHTML = '';

    if (!wrongWords || wrongWords.length === 0) {
      els.wrongModalList.appendChild(
        createEl('div', 'wrong-empty', '🎉 太棒了！目前错词图鉴空空如也，继续保持呀！')
      );
      return;
    }

    for (const item of wrongWords) {
      const word = typeof item === 'string' ? getWordById(item) : item;
      if (!word) continue;

      const card = createEl('div', 'wrong-word-card');
      const main = createEl('div', 'wrong-word-main');
      const enEl = createEl('div', 'wrong-word-en');
      enEl.innerHTML = `${escapeHtml(word.emoji || '📘')} ${renderTrickyWordHtml(word.en, word.tricky)}`;
      const metaEl = createEl(
        'div',
        'wrong-word-meta',
        `${word.zh || ''} ${word.phonetic || ''} · 错${item.wrongCount || 1}次`
      );
      main.appendChild(enEl);
      main.appendChild(metaEl);

      const actions = createEl('div', 'wrong-word-actions');
      const speakBtn = createEl('button', 'wrong-mini-btn', '🔊 读');
      speakBtn.type = 'button';
      speakBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        audio.unlock?.();
        audio.speakWord(word.en);
      });

      const masterBtn = createEl('button', 'wrong-mini-btn is-mastered', '✅ 掌握');
      masterBtn.type = 'button';
      masterBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        audio.playSfx?.('success');
        removeWrongWord(word.id);
        renderWrongModalList();
        refreshLobbyStats();
      });

      actions.appendChild(speakBtn);
      actions.appendChild(masterBtn);

      card.appendChild(main);
      card.appendChild(actions);
      card.addEventListener('click', () => {
        audio.unlock?.();
        audio.speakWord(word.en);
      });

      els.wrongModalList.appendChild(card);
    }
  }

  function openWrongModal() {
    renderWrongModalList();
    els.modalWrong?.classList.remove('hidden');
  }

  function closeWrongModal() {
    els.modalWrong?.classList.add('hidden');
  }

  function choosePerk(perkId) {
    if (!perkId) return false;
    const res = engine?.selectPerk?.(perkId);
    audio.playSfx?.('success');
    appState.perkChoices = [];
    els.modalPerk?.classList.add('hidden');
    return res !== false;
  }

  function handlePerkChoice({ choices, reason } = {}) {
    const list = Array.isArray(choices) ? choices.slice(0, 3) : [];
    if (list.length === 0) return;
    appState.perkChoices = list;

    if (els.perkModalTitle) {
      els.perkModalTitle.textContent =
        reason === 'wave' ? '🌊 波次突破 · 选一项强力词条！' : '✨ 词学觉醒 · 选一项海岛词条！';
    }
    if (els.perkCardsGrid) {
      els.perkCardsGrid.innerHTML = '';
      list.forEach((rawPerk, index) => {
        const meta = PERK_MAP.get(rawPerk.id) || rawPerk;
        const perk = { ...meta, ...rawPerk };
        const curStack = Number(
          perk.currentStack ?? perk.stack ?? appState.hudState.activePerks?.[perk.id] ?? 0
        );
        const maxStack = Number(perk.maxStack ?? 3);
        const nextStack = Math.min(maxStack, curStack + 1);

        const card = createEl('button', 'perk-card');
        card.type = 'button';
        card.dataset.perkId = perk.id;
        card.dataset.choiceIndex = String(index);

        card.appendChild(createEl('span', 'perk-card-num', String(index + 1)));
        card.appendChild(createEl('span', 'perk-card-cat', perk.category || '强化'));
        card.appendChild(createEl('div', 'perk-card-icon', perk.icon || '✨'));
        card.appendChild(createEl('h3', 'perk-card-name', perk.name || perk.id));
        card.appendChild(
          createEl(
            'span',
            'perk-card-stack',
            curStack >= maxStack ? `已满层 Lv.${maxStack}` : `Lv.${curStack} → Lv.${nextStack}`
          )
        );
        card.appendChild(createEl('p', 'perk-card-desc', perk.desc || ''));

        card.addEventListener('click', () => {
          audio.unlock?.();
          choosePerk(perk.id);
        });

        els.perkCardsGrid.appendChild(card);
      });
    }

    els.modalPerk?.classList.remove('hidden');
  }

  function renderPerksStrip(activePerks) {
    if (!els.hudPerksStrip) return;
    const entries = activePerks && typeof activePerks === 'object'
      ? Object.entries(activePerks).filter(([, lv]) => Number(lv) > 0)
      : [];
    const sig = entries.map(([id, lv]) => `${id}:${lv}`).join('|');
    if (sig === appState.lastPerkStripSig) return;
    appState.lastPerkStripSig = sig;

    if (entries.length === 0) {
      els.hudPerksStrip.innerHTML = '';
      els.hudPerksStrip.classList.add('hidden');
      return;
    }

    els.hudPerksStrip.innerHTML = '';
    for (const [id, lv] of entries) {
      const perk = PERK_MAP.get(id);
      const icon = perk?.icon || '✨';
      const name = perk?.name || id;
      const chip = createEl('span', 'perk-chip', `${icon}×${lv}`);
      chip.title = `${name} Lv.${lv}`;
      els.hudPerksStrip.appendChild(chip);
    }
    els.hudPerksStrip.classList.remove('hidden');
  }

  function renderBuildOptionsMarkup() {
    if (!els.buildOptions) return;
    els.buildOptions.innerHTML = '';
    const order = [
      { type: 'wall', key: '1' },
      { type: 'turret', key: '2' },
      { type: 'frost', key: '3' },
      { type: 'windmill', key: '4' },
    ];
    for (const slot of order) {
      const cfg = BUILDINGS[slot.type];
      if (!cfg) continue;
      const lv1 = cfg.levels[0];
      const btn = createEl('button', 'build-card-btn');
      btn.type = 'button';
      btn.dataset.buildType = slot.type;
      btn.title = cfg.shortDesc || '';

      const top = createEl('div', 'build-card-top');
      top.appendChild(createEl('span', '', `${cfg.icon} ${cfg.name}`));
      const kbd = createEl('kbd', 'kbd-cap', slot.key);
      top.appendChild(kbd);
      btn.appendChild(top);

      const cost = createEl('div', 'build-cost-row');
      const woodCostSpan = createEl('span', 'cost-chip');
      woodCostSpan.innerHTML = `${WOOD_ICO_HTML}${lv1.wood}`;
      cost.appendChild(woodCostSpan);
      if (lv1.crystal > 0) cost.appendChild(createEl('span', 'cost-chip', `💎${lv1.crystal}`));
      btn.appendChild(cost);

      btn.addEventListener('click', () => {
        audio.unlock?.();
        engine?.buildAtActivePad?.(slot.type);
      });

      els.buildOptions.appendChild(btn);
    }
  }

  function updateBuildBar(padInfo) {
    appState.activePad = padInfo || null;
    if (!els.buildBar) return;

    const near = Boolean(padInfo);
    els.buildBar.classList.toggle('hidden', !near);
    if (els.btnTouchBuild) {
      els.btnTouchBuild.classList.toggle('is-ready', near);
      if (els.touchBuildLbl) {
        els.touchBuildLbl.textContent = near && padInfo.building ? '升级' : '建造';
      }
    }
    if (!near) {
      appState.activeBranchIds = null;
      return;
    }

    if (els.buildPadName) {
      els.buildPadName.textContent =
        padInfo.pad?.label || padInfo.label || padInfo.pad?.id || padInfo.id || '海岛基座';
    }

    const wood = Number(appState.hudState.wood) || 0;
    const crystal = Number(appState.hudState.crystal) || 0;
    const bld = padInfo.building || null;

    if (!bld) {
      appState.activeBranchIds = null;
      if (els.buildPadStatus) els.buildPadStatus.textContent = '空基座 · 选择建筑';
      els.buildOptions?.classList.remove('hidden');
      els.buildExisting?.classList.add('hidden');

      const buttons = els.buildOptions?.querySelectorAll('.build-card-btn') || [];
      buttons.forEach((btn) => {
        const type = btn.dataset.buildType;
        const lv1 = BUILDINGS[type]?.levels?.[0];
        if (!lv1) return;
        const canAfford = wood >= lv1.wood && crystal >= lv1.crystal;
        btn.classList.toggle('is-affordable', canAfford);
        btn.classList.toggle('is-short', !canAfford);
      });
    } else {
      const cfg = BUILDINGS[bld.type] || {};
      const lv = Number(bld.level ?? bld.lv ?? 1);
      const maxLv = cfg.levels?.length || 3;
      const hp = Math.max(0, Math.round(Number(bld.hp) || 0));
      const maxHp = Math.max(1, Math.round(Number(bld.maxHp) || 1));
      const branchId = bld.branch || bld.branchId || null;
      const branchInfo = branchId && cfg.branches?.[branchId] ? cfg.branches[branchId] : null;

      if (els.buildPadStatus) {
        els.buildPadStatus.textContent = branchInfo
          ? `已进化 · ${branchInfo.name}`
          : `已驻守 Lv.${lv}`;
      }
      els.buildOptions?.classList.add('hidden');
      els.buildExisting?.classList.remove('hidden');

      if (els.existingName) {
        const icon = branchInfo ? branchInfo.icon : cfg.icon || '🏰';
        const title = branchInfo ? branchInfo.name : cfg.name || bld.type;
        els.existingName.textContent = `${icon} ${title} Lv.${lv}`;
      }
      if (els.existingHpBar) {
        els.existingHpBar.style.width = `${Math.max(0, Math.min(100, (hp / maxHp) * 100))}%`;
      }
      if (els.existingHpTxt) {
        els.existingHpTxt.textContent = `${hp}/${maxHp}`;
      }

      const nextCfg = cfg.levels?.[lv];
      const canUp = Boolean(nextCfg && wood >= nextCfg.wood && crystal >= nextCfg.crystal);
      const branchList = cfg.branches && lv === 2 && nextCfg ? Object.values(cfg.branches) : null;

      if (branchList && branchList.length >= 2) {
        const [branchA, branchB] = branchList;
        appState.activeBranchIds = [branchA.id, branchB.id];

        els.btnPadUpgrade?.classList.add('hidden');
        els.btnPadBranchA?.classList.remove('hidden');
        els.btnPadBranchB?.classList.remove('hidden');

        const costHtml = `${WOOD_ICO_HTML}${nextCfg.wood}${nextCfg.crystal ? ` 💎${nextCfg.crystal}` : ''}`;
        if (els.branchALabel) {
          els.branchALabel.innerHTML = `${escapeHtml(branchA.icon)} ${escapeHtml(branchA.name)} ${costHtml}`;
        }
        if (els.branchBLabel) {
          els.branchBLabel.innerHTML = `${escapeHtml(branchB.icon)} ${escapeHtml(branchB.name)} ${costHtml}`;
        }
        if (els.btnPadBranchA) {
          els.btnPadBranchA.title = branchA.desc || '';
          els.btnPadBranchA.disabled = !canUp;
        }
        if (els.btnPadBranchB) {
          els.btnPadBranchB.title = branchB.desc || '';
          els.btnPadBranchB.disabled = !canUp;
        }
      } else {
        appState.activeBranchIds = null;
        els.btnPadBranchA?.classList.add('hidden');
        els.btnPadBranchB?.classList.add('hidden');
        els.btnPadUpgrade?.classList.remove('hidden');

        if (els.btnPadUpgrade && els.upgradeBtnLabel) {
          if (!nextCfg || lv >= maxLv) {
            els.upgradeBtnLabel.textContent = branchInfo ? `已进化·${branchInfo.name}` : '已满级';
            els.btnPadUpgrade.disabled = true;
          } else {
            els.upgradeBtnLabel.innerHTML = `升级 ${WOOD_ICO_HTML}${nextCfg.wood}${nextCfg.crystal ? ` 💎${nextCfg.crystal}` : ''}`;
            els.btnPadUpgrade.disabled = !canUp;
          }
        }
      }

      if (els.btnPadRepair && els.repairBtnLabel) {
        const damaged = hp < maxHp;
        els.btnPadRepair.disabled = !damaged;
        els.repairBtnLabel.textContent = damaged ? '修复' : '满血';
      }
    }
  }

  function syncTouchControlsVisibility() {
    if (!els.touchControls) return;
    const shouldShow =
      appState.touchManualOverride !== null ? appState.touchManualOverride : isTouchPreferred();
    els.touchControls.classList.toggle('hidden', !shouldShow);
    if (els.btnToggleTouch) {
      els.btnToggleTouch.classList.toggle('is-off', !shouldShow);
    }
  }

  function syncJoystickThumb() {
    const zone = els.touchJoystick;
    if (!els.joystickThumb || !inputManager?.getJoystickVisual) return;
    const vis = inputManager.getJoystickVisual();
    if (!vis || !vis.active) {
      zone?.classList.remove('is-dragging');
      els.joystickThumb.style.transform = 'translate(0px, 0px)';
      return;
    }
    zone?.classList.add('is-dragging');
    const dx = (vis.kx || 0) - (vis.ox || 0);
    const dy = (vis.ky || 0) - (vis.oy || 0);
    const scale = 28 / Math.max(1, vis.radius || 54);
    els.joystickThumb.style.transform = `translate(${(dx * scale).toFixed(1)}px, ${(dy * scale).toFixed(1)}px)`;
  }

  function handleStateSync(hudState) {
    if (!hudState) return;
    appState.hudState = { ...appState.hudState, ...hudState };

    const mode = hudState.mode || hudState.gameMode || appState.gameMode || 'classic';
    const day = Number(hudState.day || 1);
    const wave = Number(hudState.wave ?? hudState.day ?? 1);
    const totalDays = Number(hudState.totalDays || WORLD_CONFIG.totalDays || 3);
    const rawPhase = hudState.phase || 'day';
    const phase =
      rawPhase === 'night'
        ? 'night'
        : rawPhase === 'victory'
          ? 'victory'
          : rawPhase === 'defeat'
            ? 'defeat'
            : 'day';
    const timeLeft = Math.max(0, Math.ceil(Number(hudState.timeLeft ?? hudState.phaseTimer ?? 0)));

    // 统计夜晚/突袭击杀数
    const enemyCountNow = Math.max(
      0,
      Math.floor(Number(hudState.enemiesRemaining ?? hudState.enemiesLeft ?? hudState.enemyCount ?? 0))
    );
    if (phase === 'night' && appState.prevPhase === 'night' && enemyCountNow < appState.prevEnemyCount) {
      appState.sessionKills += appState.prevEnemyCount - enemyCountNow;
    }
    appState.prevPhase = phase;
    appState.prevEnemyCount = enemyCountNow;

    if (mode === 'blitz') {
      if (els.hudDayBadge) els.hudDayBadge.textContent = '⚡ 极速突袭';
      if (els.hudPhaseBadge) {
        els.hudPhaseBadge.textContent = '🔥 狂热冲分';
        els.hudPhaseBadge.classList.add('is-day');
        els.hudPhaseBadge.classList.remove('is-night');
      }
      if (els.btnSkipDay) els.btnSkipDay.classList.add('hidden');
      els.hudBaseItem?.classList.add('hidden');
      els.hudWoodPill?.classList.add('hidden');
      els.hudCrystalPill?.classList.add('hidden');
      els.hudBlitzScorePill?.classList.remove('hidden');
      if (els.hudBlitzScore) {
        els.hudBlitzScore.textContent = String(Math.floor(Number(hudState.blitzScore ?? 0)));
      }
    } else {
      els.hudBaseItem?.classList.remove('hidden');
      els.hudWoodPill?.classList.remove('hidden');
      els.hudCrystalPill?.classList.remove('hidden');
      els.hudBlitzScorePill?.classList.add('hidden');

      if (els.hudDayBadge) {
        els.hudDayBadge.textContent =
          mode === 'endless' ? `♾️ 无尽第 ${wave} 波` : `第 ${day}/${totalDays} 天`;
      }
      if (els.hudPhaseBadge) {
        if (mode === 'endless') {
          els.hudPhaseBadge.textContent =
            phase === 'night' ? '🌙 怪潮' : phase === 'victory' ? '🏆 胜利' : phase === 'defeat' ? '🛡️ 整备' : '☀️ 整备';
        } else {
          els.hudPhaseBadge.textContent =
            phase === 'night' ? '🌙 夜晚' : phase === 'victory' ? '🏆 胜利' : phase === 'defeat' ? '🛡️ 整备' : '☀️ 白天';
        }
        els.hudPhaseBadge.classList.toggle('is-day', phase === 'day');
        els.hudPhaseBadge.classList.toggle('is-night', phase === 'night');
      }
      if (els.btnSkipDay) els.btnSkipDay.classList.toggle('hidden', phase !== 'day');
    }

    if (els.hudTimer) els.hudTimer.textContent = `${timeLeft}s`;

    const baseHp = Math.max(0, Math.round(Number(hudState.baseHp ?? WORLD_CONFIG.baseMaxHp)));
    const baseMaxHp = Math.max(1, Math.round(Number(hudState.baseMaxHp ?? WORLD_CONFIG.baseMaxHp)));
    if (els.hudBaseBar) els.hudBaseBar.style.width = `${Math.min(100, (baseHp / baseMaxHp) * 100)}%`;
    if (els.hudBaseTxt) els.hudBaseTxt.textContent = `${baseHp}`;

    const heroHp = Math.max(0, Math.round(Number(hudState.heroHp ?? WORLD_CONFIG.heroMaxHp)));
    const heroMaxHp = Math.max(1, Math.round(Number(hudState.heroMaxHp ?? WORLD_CONFIG.heroMaxHp)));
    if (els.hudHeroBar) els.hudHeroBar.style.width = `${Math.min(100, (heroHp / heroMaxHp) * 100)}%`;
    if (els.hudHeroTxt) {
      els.hudHeroTxt.textContent = hudState.heroDead ? '复活中' : `${heroHp}`;
    }

    if (els.hudWood) els.hudWood.textContent = String(Math.floor(Number(hudState.wood ?? 0)));
    if (els.hudCrystal) els.hudCrystal.textContent = String(Math.floor(Number(hudState.crystal ?? 0)));

    const combo = Math.max(0, Math.floor(Number(hudState.combo ?? 0)));
    if (els.hudComboPill && els.hudCombo) {
      els.hudComboPill.classList.toggle('hidden', combo <= 0);
      els.hudCombo.textContent = String(combo);
    }
    if (els.bountyComboTag) {
      els.bountyComboTag.classList.toggle('hidden', combo <= 0);
      els.bountyComboTag.textContent = `🔥 ${combo}连击`;
    }

    // 左卡：实时弹匣 & 炮塔词能胶囊
    const weaponObj = WEAPON_MAP.get(hudState.weaponId || appState.weaponId) || HERO_WEAPONS[0];
    const maxAmmo = Math.max(1, Math.round(Number(hudState.maxAmmo ?? weaponObj.magSize ?? 18)));
    const ammo = Math.max(0, Math.round(Number(hudState.ammo ?? maxAmmo)));
    const isReloading = Boolean(
      hudState.reloading ?? hudState.isReloading ?? Number(hudState.reloadTimer || 0) > 0
    );
    const isUnlimited = Boolean(
      hudState.unlimitedAmmo ??
        (Number(hudState.unlimitedAmmoTimer || 0) > 0 || Number(hudState.wordOverloadTimer || 0) > 0)
    );
    if (els.hudAmmoPill) {
      els.hudAmmoPill.classList.toggle('is-reloading', isReloading && !isUnlimited);
      els.hudAmmoPill.classList.toggle('is-unlimited', isUnlimited);
      if (isUnlimited) {
        els.hudAmmoPill.textContent = '🌟 无限弹药';
      } else if (isReloading) {
        els.hudAmmoPill.textContent = '🔄 装弹中';
      } else {
        els.hudAmmoPill.textContent = `💧 ${ammo}/${maxAmmo}`;
      }
    }

    if (els.hudTowerEnergyPill) {
      els.hudTowerEnergyPill.classList.toggle('hidden', mode === 'blitz');
      if (mode !== 'blitz') {
        let energyPct = 100;
        if (Number.isFinite(Number(hudState.towerEnergyPct))) {
          energyPct = Math.round(Number(hudState.towerEnergyPct));
        } else if (hudState.towerEnergy && typeof hudState.towerEnergy === 'object') {
          const val = Number(hudState.towerEnergy.value ?? hudState.towerEnergy.current ?? 100);
          const mx = Math.max(
            1,
            Number(hudState.towerEnergy.max ?? hudState.towerEnergyMax ?? hudState.maxTowerEnergy ?? 100)
          );
          energyPct = Math.round((val / mx) * 100);
        } else if (
          hudState.towerEnergy !== undefined &&
          hudState.towerEnergy !== null &&
          Number.isFinite(Number(hudState.towerEnergy))
        ) {
          const val = Number(hudState.towerEnergy);
          const mx = Number(hudState.towerEnergyMax ?? hudState.maxTowerEnergy ?? 100);
          energyPct = mx > 0 ? Math.round((val / mx) * 100) : Math.round(val);
        }
        energyPct = Math.max(0, Math.min(100, energyPct));
        els.hudTowerEnergyPill.textContent = `⚡ 词能 ${energyPct}%`;
        els.hudTowerEnergyPill.classList.toggle('is-low', energyPct < 30);
      }
    }

    // 中卡右侧：活水词库进度徽章
    if (els.hudWordProgress) {
      const wp = hudState.wordProgress;
      if (wp && typeof wp === 'object') {
        let text = wp.allMode
          ? `📚 ${wp.currentUnitLabel || '全册活水'}`
          : `📚 ${wp.currentUnitLabel || 'Unit'} · ${wp.masteredInUnit ?? 0}/${wp.totalInUnit ?? 0}`;
        const rehearsal = Math.max(0, Math.floor(Number(wp.rehearsalCount ?? 0)));
        if (rehearsal > 0) {
          text += ` · 🔁回炉${rehearsal}`;
        }
        els.hudWordProgress.textContent = text;
        els.hudWordProgress.classList.toggle('has-rehearsal', rehearsal > 0);
        els.hudWordProgress.title = wp.allMode
          ? '全册活水调度：智能优先复习生词与错词'
          : `${wp.currentUnitLabel || ''} ${wp.currentUnitTitle || ''}：全部单词连对2轮自动解锁下一单元`;
      } else {
        els.hudWordProgress.textContent = appState.unitScope === 'all' ? '📚 全册活水' : '📚 活水词库';
        els.hudWordProgress.classList.remove('has-rehearsal');
      }
    }

    // 中心面板：极速突袭全程 & 白天显示悬赏词；夜晚显示波次、宝箱与 Boss
    const showBounty = mode === 'blitz' || phase === 'day';
    const showNight = mode !== 'blitz' && phase === 'night';
    if (els.hudBountyPanel && els.hudNightPanel) {
      els.hudBountyPanel.classList.toggle('hidden', !showBounty);
      els.hudNightPanel.classList.toggle('hidden', !showNight);
    }

    if (showNight) {
      if (els.nightWaveTitle) {
        els.nightWaveTitle.textContent =
          mode === 'endless' ? `♾️ 无尽第 ${wave} 波怪潮中` : '🌙 夜晚怪潮守卫中';
      }
      const enemiesLeft = Math.max(
        0,
        Math.floor(Number(hudState.enemiesRemaining ?? hudState.enemiesLeft ?? hudState.enemyCount ?? 0))
      );
      if (els.hudEnemiesLeft) els.hudEnemiesLeft.textContent = String(enemiesLeft);

      const cratesCount = Number(hudState.cratesCount ?? 0);
      const crateWord = hudState.bountyWord || appState.currentBountyWord;
      const showCrate = cratesCount > 0 && Boolean(crateWord);
      if (els.nightCrateBanner) {
        els.nightCrateBanner.classList.toggle('hidden', !showCrate);
        if (showCrate && els.nightCrateZh) {
          els.nightCrateZh.textContent = `${crateWord.zh || crateWord.en || ''} ${crateWord.emoji || ''}`.trim();
        }
      }

      const bossObj = hudState.boss && typeof hudState.boss === 'object' ? hudState.boss : null;
      const bossHp = Number(bossObj ? bossObj.hp : hudState.bossHp ?? 0);
      const bossMaxHp = Math.max(1, Number(bossObj ? bossObj.maxHp : hudState.bossMaxHp ?? 760));
      const bossActive = Boolean(
        bossObj?.active ?? hudState.bossActive ?? (bossObj && bossHp > 0) ?? (day >= 3 && bossHp > 0)
      );

      if (els.bossHpWrap) {
        els.bossHpWrap.classList.toggle('hidden', !bossActive);
        if (bossActive) {
          if (els.bossHpBar) {
            els.bossHpBar.style.width = `${Math.max(0, Math.min(100, (bossHp / bossMaxHp) * 100))}%`;
          }
          if (els.bossHpTxt) {
            els.bossHpTxt.textContent = `${Math.max(0, Math.round(bossHp))} / ${Math.round(bossMaxHp)}`;
          }
        }
      }
    }

    renderPerksStrip(hudState.activePerks);

    if (els.touchRollPct) {
      const pct = Math.max(
        0,
        Math.min(
          100,
          Math.round(
            Number(
              hudState.rollChargePct ??
                hudState.ultPercent ??
                hudState.ultCharge ??
                (hudState.rollReady === false ? 0 : 100)
            )
          )
        )
      );
      els.touchRollPct.textContent = `${pct}%`;
    }

    // 监测音频 speakCount 变化以同步按钮 .is-speaking 脉冲
    const currentSpeakCount = audio.getDebugState().speakCount || 0;
    if (currentSpeakCount > appState.lastSpeakCount) {
      appState.lastSpeakCount = currentSpeakCount;
      pulseSpeakButtons();
    }

    if (appState.activePad) {
      updateBuildBar(appState.activePad);
    }
    syncJoystickThumb();
  }

  function handleBountyChange(word) {
    appState.currentBountyWord = word || null;
    if (!word) return;
    if (els.bountyZh) els.bountyZh.textContent = word.zh || word.en || '';
    if (els.bountyEmoji) els.bountyEmoji.textContent = word.emoji || '✨';
    if (els.bountyPhonetic) els.bountyPhonetic.textContent = word.phonetic || '';
    if (els.nightCrateZh) {
      els.nightCrateZh.textContent = `${word.zh || word.en || ''} ${word.emoji || ''}`.trim();
    }
    if (els.wrongFeedbackBanner) els.wrongFeedbackBanner.classList.add('hidden');
  }

  function handleWrongFeedback({ targetWord, expectedWord } = {}) {
    const expected = expectedWord || appState.currentBountyWord;
    if (expected?.id && !appState.sessionWrongIds.includes(expected.id)) {
      appState.sessionWrongIds.push(expected.id);
    }
    if (!els.wrongFeedbackBanner || !els.wrongFeedbackText) return;
    if (!expected) return;

    const targetHtml = targetWord
      ? `点到 <b>${escapeHtml(targetWord.en)}</b>（${escapeHtml(targetWord.zh)}），`
      : '';
    const trickyWordHtml = renderTrickyWordHtml(expected.en, expected.tricky);
    els.wrongFeedbackText.innerHTML = `${targetHtml}我们要找的是 ${trickyWordHtml}（${escapeHtml(expected.zh)}）`;
    els.wrongFeedbackBanner.classList.remove('hidden');

    clearTimeout(appState.wrongFeedbackTimer);
    appState.wrongFeedbackTimer = setTimeout(() => {
      els.wrongFeedbackBanner.classList.add('hidden');
    }, 4500);
  }

  function handleGameOver(result = {}) {
    els.modalPerk?.classList.add('hidden');
    const mode = result.mode || appState.hudState.mode || appState.gameMode || 'classic';
    const victory = Boolean(result.victory);
    const wordsCount = Number(result.wordsLearnedCount ?? result.wordsCollected ?? result.words ?? 0);
    const killsCount = Number(result.kills ?? appState.sessionKills ?? 0);
    const waveReached = Number(result.waveReached ?? result.wave ?? appState.hudState.wave ?? result.day ?? 1);
    const blitzScore = Number(result.blitzScore ?? appState.hudState.blitzScore ?? 0);
    const baseHpRatio = Math.max(0, Number(result.baseHp ?? 0)) / Math.max(1, WORLD_CONFIG.baseMaxHp);
    const computedStars = victory
      ? result.stars || (baseHpRatio >= 0.75 ? 3 : baseHpRatio >= 0.4 ? 2 : 1)
      : 0;

    const summary = recordRunSummary({
      victory,
      mode,
      dayReached: result.day ?? appState.hudState.day ?? 1,
      waveReached,
      blitzScore,
      kills: killsCount,
      wordsCollected: wordsCount,
      wrongWordIds: appState.sessionWrongIds,
      stars: computedStars,
    });

    refreshLobbyStats();
    const stars = victory ? Math.max(1, Math.min(3, Number(summary.stars) || 3)) : 0;

    if (els.resultStars) {
      if (mode === 'endless') {
        els.resultStars.textContent = waveReached >= 5 ? '🏆♾️🏆' : '♾️';
      } else if (mode === 'blitz') {
        els.resultStars.textContent = blitzScore >= 500 ? '🏆⚡🏆' : '⚡';
      } else {
        els.resultStars.textContent = victory ? '⭐'.repeat(stars) : '🛡️';
      }
    }

    if (els.modalResultTitle) {
      if (mode === 'endless') {
        els.modalResultTitle.textContent = `♾️ 无尽守岛结算 · 第 ${waveReached} 波`;
      } else if (mode === 'blitz') {
        els.modalResultTitle.textContent = '⚡ 极速突袭结算！';
      } else {
        els.modalResultTitle.textContent = victory ? '🎉 海岛守卫成功！' : '🛡️ 战术整备撤退';
      }
    }

    if (els.resultSubtitle) {
      if (mode === 'endless') {
        els.resultSubtitle.textContent = `成功抵御至第 ${waveReached} 波怪潮，历史最高：第 ${summary.bestEndlessWave} 波！`;
      } else if (mode === 'blitz') {
        els.resultSubtitle.textContent = `120秒单词突袭获得 ${blitzScore} 分，历史最高：${summary.bestBlitzScore} 分！`;
      } else {
        els.resultSubtitle.textContent = victory
          ? '小鱼和防线稳稳守住了整座海岛与单词宝藏！'
          : '本轮收获的经验与星币已全数保留，复习错词后再战！';
      }
    }

    if (els.resultModeBanner) {
      if (mode === 'endless') {
        els.resultModeBanner.textContent = `♾️ 到达波数：第 ${waveReached} 波 ｜ 最高纪录：第 ${summary.bestEndlessWave} 波`;
        els.resultModeBanner.classList.remove('hidden');
      } else if (mode === 'blitz') {
        els.resultModeBanner.textContent = `⚡ 本局积分：${blitzScore} 分 ｜ 最高纪录：${summary.bestBlitzScore} 分`;
        els.resultModeBanner.classList.remove('hidden');
      } else {
        els.resultModeBanner.classList.add('hidden');
      }
    }

    if (els.resKills) els.resKills.textContent = String(killsCount);
    if (els.resWords) els.resWords.textContent = String(wordsCount);
    if (els.resCombo) els.resCombo.textContent = String(result.maxCombo ?? result.combo ?? 0);
    if (els.resCoins) els.resCoins.textContent = `+${summary.earnedCoins ?? result.earnedCoins ?? 0}`;

    // 渲染本局 FSRS 错词清单（优先本局错词，补充近期错词本）
    if (els.resultWrongList) {
      els.resultWrongList.innerHTML = '';
      const rawIds =
        Array.isArray(result.wrongWords) && result.wrongWords.length > 0
          ? result.wrongWords
          : appState.sessionWrongIds.length > 0
            ? appState.sessionWrongIds
            : getWrongWords().slice(0, 6);
      const seen = new Set();
      const cards = [];
      for (const entry of rawIds) {
        const word = typeof entry === 'string' ? getWordById(entry) : entry;
        if (!word || seen.has(word.id)) continue;
        seen.add(word.id);
        cards.push(word);
      }

      if (cards.length === 0) {
        els.resultWrongList.appendChild(
          createEl('div', 'wrong-empty', '🌟 本局零错词，全词一次命中！太厉害啦！')
        );
      } else {
        for (const word of cards) {
          const card = createEl('div', 'wrong-word-card');
          const main = createEl('div', 'wrong-word-main');
          const enEl = createEl('div', 'wrong-word-en');
          enEl.innerHTML = `${escapeHtml(word.emoji || '📘')} ${renderTrickyWordHtml(word.en, word.tricky)}`;
          main.appendChild(enEl);
          main.appendChild(createEl('div', 'wrong-word-meta', `${word.zh || ''} ${word.phonetic || ''}`));

          const speakBtn = createEl('button', 'wrong-mini-btn', '🔊 跟读');
          speakBtn.type = 'button';
          speakBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            audio.unlock?.();
            audio.speakWord(word.en);
          });

          card.appendChild(main);
          card.appendChild(speakBtn);
          card.addEventListener('click', () => {
            audio.unlock?.();
            audio.speakWord(word.en);
          });
          els.resultWrongList.appendChild(card);
        }
      }
    }

    els.modalResult?.classList.remove('hidden');
  }

  function ensureEngineReady() {
    if (!inputManager) {
      inputManager = createInputManager(els.canvas, {
        fire: els.btnTouchAttack,
        roll: els.btnTouchRoll,
        build: els.btnTouchBuild,
        speak: els.btnTouchSpeak,
      });
    }
    if (!engine) {
      engine = createGameEngine({
        canvas: els.canvas,
        memory: memoryBridge,
        audio,
        input: inputManager,
        callbacks: {
          onStateChange: handleStateSync,
          onStateSync: handleStateSync,
          onBountyChange: handleBountyChange,
          onPadNear: updateBuildBar,
          onWrongFeedback: handleWrongFeedback,
          onPerkChoice: handlePerkChoice,
          onPhaseBanner: (b) => b?.title && showToast(b.title, 'info'),
          onToast: showToast,
          onGameOver: handleGameOver,
        },
      });
    }
  }

  function startEyeCareClock() {
    clearInterval(appState.eyeCareInterval);
    appState.eyeCareSeconds = 0;
    appState.eyeCareWarned = false;
    els.eyecareBanner?.classList.add('hidden');
    if (els.playEyecareTimer) els.playEyecareTimer.textContent = '00:00';

    appState.eyeCareInterval = setInterval(() => {
      if (!appState.inPlay) return;
      appState.eyeCareSeconds += 1;
      if (els.playEyecareTimer) {
        els.playEyecareTimer.textContent = formatSecClock(appState.eyeCareSeconds);
      }
      if (appState.eyeCareSeconds >= 900 && !appState.eyeCareWarned) {
        appState.eyeCareWarned = true;
        els.eyecareBanner?.classList.remove('hidden');
      }
    }, 1000);
  }

  function enterPlayScreen() {
    audio.unlock?.();
    audio.preloadSfx?.();
    closeWrongModal();
    els.modalPerk?.classList.add('hidden');
    els.modalResult?.classList.add('hidden');

    appState.inPlay = true;
    appState.activePad = null;
    appState.activeBranchIds = null;
    appState.perkChoices = [];
    appState.lastPerkStripSig = '';
    appState.currentBountyWord = null;
    appState.sessionWrongIds = [];
    appState.sessionKills = 0;
    appState.prevEnemyCount = 0;
    appState.prevPhase = 'day';
    appState.hudState.mode = appState.gameMode;
    appState.hudState.weaponId = appState.weaponId;
    const initWeapon = WEAPON_MAP.get(appState.weaponId) || HERO_WEAPONS[0];
    appState.hudState.ammo = initWeapon.magSize || 18;
    appState.hudState.maxAmmo = initWeapon.magSize || 18;
    appState.hudState.towerEnergy = 100;
    appState.hudState.towerEnergyMax = 100;
    appState.hudState.wordProgress = null;
    appState.hudState.activePerks = {};
    renderPerksStrip({});
    if (els.hudAmmoPill) {
      els.hudAmmoPill.className = 'res-pill res-ammo';
      els.hudAmmoPill.textContent = `💧 ${appState.hudState.ammo}/${appState.hudState.maxAmmo}`;
    }
    if (els.hudTowerEnergyPill) {
      els.hudTowerEnergyPill.className = 'res-pill res-energy';
      els.hudTowerEnergyPill.classList.toggle('hidden', appState.gameMode === 'blitz');
      els.hudTowerEnergyPill.textContent = '⚡ 词能 100%';
    }
    if (els.hudWordProgress) {
      els.hudWordProgress.classList.remove('has-rehearsal');
      els.hudWordProgress.textContent = appState.unitScope === 'all' ? '📚 全册活水' : '📚 活水词库';
    }

    els.screenLobby?.classList.remove('active');
    els.screenPlay?.classList.add('active');

    syncTouchControlsVisibility();
    syncAudioButtons();
    updateBuildBar(null);
    ensureEngineReady();

    requestAnimationFrame(() => {
      engine?.resize?.();
      engine?.start?.({
        subjectId: appState.subjectId,
        unitScope: appState.unitScope,
        difficulty: appState.difficulty,
        mode: appState.gameMode,
        gameMode: appState.gameMode,
        weaponId: appState.weaponId,
      });
    });

    startEyeCareClock();
  }

  function returnToLobby() {
    appState.inPlay = false;
    clearInterval(appState.eyeCareInterval);
    engine?.stop?.();
    els.modalPerk?.classList.add('hidden');
    els.modalResult?.classList.add('hidden');
    els.screenPlay?.classList.remove('active');
    els.screenLobby?.classList.add('active');
    refreshLobbyStats();
    syncAudioButtons();
  }

  function triggerSpeakBounty() {
    audio.unlock?.();
    if (engine?.speakCurrentWord) {
      engine.speakCurrentWord();
    } else if (appState.currentBountyWord) {
      audio.speakWord(appState.currentBountyWord.en);
    }
    pulseSpeakButtons();
  }

  // ==================== 事件绑定 ====================
  function bindEvents() {
    [els.btnLobbyMute, els.btnPlayMute].forEach((btn) => {
      btn?.addEventListener('click', () => {
        audio.unlock?.();
        audio.toggleMute();
        persistPrefs();
        syncAudioButtons();
      });
    });

    [els.btnLobbyBgm, els.btnPlayBgm].forEach((btn) => {
      btn?.addEventListener('click', () => {
        audio.unlock?.();
        audio.toggleBgm();
        persistPrefs();
        syncAudioButtons();
      });
    });

    els.btnOpenWrong?.addEventListener('click', () => {
      audio.unlock?.();
      audio.playSfx?.('click');
      openWrongModal();
    });

    els.btnCloseWrong?.addEventListener('click', closeWrongModal);
    els.btnCloseWrongFoot?.addEventListener('click', closeWrongModal);
    els.modalWrong?.addEventListener('click', (e) => {
      if (e.target === els.modalWrong) closeWrongModal();
    });

    els.btnClearWrong?.addEventListener('click', () => {
      clearWrongWords();
      audio.playSfx?.('click');
      renderWrongModalList();
      refreshLobbyStats();
    });

    els.btnStartGame?.addEventListener('click', enterPlayScreen);
    els.btnBackLobby?.addEventListener('click', returnToLobby);

    els.btnSkipDay?.addEventListener('click', () => {
      audio.unlock?.();
      engine?.skipDayToNight?.();
    });

    els.btnSpeakWord?.addEventListener('click', triggerSpeakBounty);
    els.btnNightCrateSpeak?.addEventListener('click', triggerSpeakBounty);

    els.btnPadUpgrade?.addEventListener('click', () => {
      audio.unlock?.();
      engine?.upgradeActivePad?.();
    });

    els.btnPadBranchA?.addEventListener('click', () => {
      audio.unlock?.();
      const branchId = appState.activeBranchIds?.[0];
      engine?.upgradeActivePad?.(branchId);
    });

    els.btnPadBranchB?.addEventListener('click', () => {
      audio.unlock?.();
      const branchId = appState.activeBranchIds?.[1];
      engine?.upgradeActivePad?.(branchId);
    });

    els.btnPadRepair?.addEventListener('click', () => {
      audio.unlock?.();
      engine?.repairActivePad?.();
    });

    els.btnPadDemolish?.addEventListener('click', () => {
      audio.unlock?.();
      engine?.demolishActivePad?.();
    });

    els.btnToggleTouch?.addEventListener('click', () => {
      const currentlyShown = !els.touchControls?.classList.contains('hidden');
      appState.touchManualOverride = !currentlyShown;
      syncTouchControlsVisibility();
    });

    els.btnDismissEyecare?.addEventListener('click', () => {
      els.eyecareBanner?.classList.add('hidden');
    });

    els.btnResultLobby?.addEventListener('click', returnToLobby);
    els.btnResultRetry?.addEventListener('click', enterPlayScreen);

    // 键盘快捷键：三选一 1/2/3、4 建风车、Q 选分支B、F 修复、X 拆除、Esc 关错词弹窗
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape') {
          if (!els.modalWrong?.classList.contains('hidden')) {
            closeWrongModal();
          }
          return;
        }
        if (!appState.inPlay) return;

        // 肉鸽三选一弹窗打开时，优先捕获 1/2/3 秒选
        if (els.modalPerk && !els.modalPerk.classList.contains('hidden')) {
          const idx =
            e.code === 'Digit1' || e.code === 'Numpad1' || e.key === '1'
              ? 0
              : e.code === 'Digit2' || e.code === 'Numpad2' || e.key === '2'
                ? 1
                : e.code === 'Digit3' || e.code === 'Numpad3' || e.key === '3'
                  ? 2
                  : -1;
          if (idx >= 0 && appState.perkChoices[idx]) {
            e.preventDefault();
            e.stopPropagation();
            audio.unlock?.();
            choosePerk(appState.perkChoices[idx].id);
          }
          return;
        }

        const keyLower = (e.key || '').toLowerCase();
        if (e.code === 'KeyF' || keyLower === 'f') {
          engine?.repairActivePad?.();
        } else if (e.code === 'KeyX' || keyLower === 'x') {
          engine?.demolishActivePad?.();
        } else if (e.code === 'KeyQ' || keyLower === 'q') {
          const branchB = appState.activeBranchIds?.[1];
          if (branchB) engine?.upgradeActivePad?.(branchB);
        } else if (e.code === 'Digit4' || e.code === 'Numpad4' || keyLower === '4') {
          if (appState.activePad && !appState.activePad.building) {
            engine?.buildAtActivePad?.('windmill');
          }
        }
      },
      true
    );

    window.addEventListener('resize', () => {
      if (appState.inPlay) {
        syncTouchControlsVisibility();
        engine?.resize?.();
      }
    });

    // 拖动左半屏动态摇杆时立即隐藏静态提示圈，松开恢复
    ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach((evtName) => {
      els.canvas?.addEventListener(evtName, () => {
        if (appState.inPlay) syncJoystickThumb();
      });
    });
    ['pointerup', 'pointercancel'].forEach((evtName) => {
      window.addEventListener(evtName, () => {
        if (appState.inPlay) syncJoystickThumb();
      });
    });
  }

  // ==================== 全局调试钩子 window.__xiaoyuDebug ====================
  window.__xiaoyuDebug = {
    getSnapshot() {
      return engine?.getDebugSnapshot?.() || null;
    },
    getWordAudioMapSize() {
      return Object.keys(WORD_AUDIO_MAP || {}).length;
    },
    getPerkPoolSize() {
      return PERK_POOL.length;
    },
    getBountyWord() {
      return appState.currentBountyWord || engine?.getDebugSnapshot?.()?.bountyWord || null;
    },
    getAudioState() {
      return audio.getDebugState();
    },
    getMemoryStats() {
      return getStats();
    },
    forcePhase(day, phase) {
      return engine?.debugForcePhase?.(day, phase);
    },
    teleport(x, y) {
      return engine?.debugTeleport?.(x, y);
    },
    hitTarget(kind) {
      return engine?.debugHitTarget?.(kind);
    },
    buildAt(type) {
      return engine?.buildAtActivePad?.(type);
    },
    upgradePad(branchId) {
      return engine?.upgradeActivePad?.(branchId);
    },
    demolishPad() {
      return engine?.demolishActivePad?.();
    },
    selectMode(modeId) {
      return selectMode(modeId);
    },
    selectWeapon(weaponId) {
      return selectWeapon(weaponId);
    },
    triggerPerkChoice() {
      if (typeof engine?.debugTriggerPerkChoice === 'function') {
        return engine.debugTriggerPerkChoice();
      }
      if (typeof engine?.triggerPerkChoice === 'function') {
        return engine.triggerPerkChoice();
      }
      handlePerkChoice({ choices: PERK_POOL.slice(0, 3), reason: 'debug' });
      return true;
    },
    selectPerk(perkId) {
      return choosePerk(perkId);
    },
    setVirtualInput(patch) {
      return inputManager?.setVirtualState?.(patch);
    },
    openWrongModal() {
      openWrongModal();
    },
  };

  // 首屏初始化
  renderModeSelector();
  renderWeaponSelector();
  renderSubjectPacks();
  renderUnitSelector();
  renderDifficultySelector();
  renderBuildOptionsMarkup();
  syncHeroLoadoutPreview();
  refreshLobbyStats();
  syncAudioButtons();
  bindEvents();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootApp, { once: true });
} else {
  bootApp();
}
  })();
})();
