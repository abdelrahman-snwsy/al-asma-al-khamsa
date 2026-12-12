(function () {
    "use strict";

    var root = document.getElementById("root");
    if (!root) return;
    var initialMarkup = root.innerHTML;

    var MCQS = [
        { answer: 2, why: "«إلى» حرف جر، فيأتي الاسم بعده مجرورًا بالياء: ذي العلم." },
        { answer: 1, why: "«حماك» مفعول به منصوب وعلامة نصبه الألف." },
        { answer: 1, why: "«أبيه» مضاف إليه مجرور وعلامة جره الياء." },
        { answer: 2, why: "«أخي» مبتدأ مرفوع، وهو مضاف إلى ياء المتكلم فتُعرب بالحركات." },
        { answer: 2, why: "بعد حرف الجر «على» تُجر بالياء: على أبيك." },
        { answer: 0, why: "شرط «ذو» أن تكون بمعنى صاحب." }
    ];

    var MATCH = [
        { reason: 3, sentence: "زار أبي أقاربَنا أمسِ." },
        { reason: 0, sentence: "ذوو العلمِ مكرمون." },
        { reason: 1, sentence: "ما أجملَ الابتسامةَ على فمِ الطفلِ!" },
        { reason: 2, sentence: "تحمّلَ الأخوانِ المسئوليةَ!" }
    ];

    var FILLS = [
        { answers: ["أبوك", "أخوك", "حموك"], why: "مبتدأ مرفوع وعلامة رفعه الواو." },
        { answers: ["ذا"], why: "مفعول به منصوب وعلامة نصبه الألف." },
        { answers: ["فيك"], why: "اسم مجرور وعلامة جره الياء." }
    ];

    var TOTAL = MATCH.length + MCQS.length + FILLS.length;

    function normalise(value) {
        return String(value)
            .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
            .replace(/[أإآٱ]/g, "ا")
            .replace(/ى/g, "ي")
            .replace(/ة/g, "ه")
            .replace(/\s+/g, " ")
            .trim();
    }

    function init() {
        var progress = root.querySelector(".lesson-progress");
        var quiz = root.querySelector(".lesson-quiz");
        var matchBox = root.querySelector(".lesson-match");
        if (!progress || !quiz || !matchBox) return;

        var columns = matchBox.querySelectorAll("div");
        var wordButtons = columns[0] ? Array.prototype.slice.call(columns[0].querySelectorAll(".lesson-match-btn")) : [];
        var reasonButtons = columns[1] ? Array.prototype.slice.call(columns[1].querySelectorAll(".lesson-match-btn")) : [];

        var questionBoxes = Array.prototype.slice.call(quiz.querySelectorAll(".lesson-q"));
        var mcqBoxes = questionBoxes.filter(function (box) { return box.querySelector(".lesson-opts"); });
        var fillBoxes = questionBoxes.filter(function (box) { return box.querySelector(".lesson-input"); });

        var chosen = mcqBoxes.map(function () { return null; });
        var fillState = fillBoxes.map(function () { return "idle"; });
        var solved = [];
        var selectedWord = null;

        function answeredCount() {
            var count = solved.length;
            chosen.forEach(function (value) { if (value !== null) count += 1; });
            fillState.forEach(function (value) { if (value !== "idle") count += 1; });
            return count;
        }

        function correctCount() {
            var count = solved.length;
            chosen.forEach(function (value, index) { if (value !== null && value === MCQS[index].answer) count += 1; });
            fillState.forEach(function (value) { if (value === "ok") count += 1; });
            return count;
        }

        function drawProgress() {
            var answered = answeredCount();
            progress.innerHTML = "أجبت <bdi>" + answered + "</bdi> من <bdi>" + TOTAL + "</bdi>.";
            if (answered === TOTAL) showResult();
        }

        function feedback(box, ok, text) {
            var previous = box.querySelector(".lesson-fb");
            if (previous) previous.parentNode.removeChild(previous);
            var paragraph = document.createElement("p");
            paragraph.className = "lesson-fb " + (ok ? "lesson-fb-ok" : "lesson-fb-no");
            paragraph.textContent = text;
            var anchor = box.querySelector(".lesson-fill") || box.querySelector(".lesson-opts");
            anchor.parentNode.insertBefore(paragraph, anchor.nextSibling);
        }

        function showResult() {
            var existing = quiz.querySelector(".lesson-result");
            if (existing) existing.parentNode.removeChild(existing);
            var correct = correctCount();
            var percent = Math.round((correct / TOTAL) * 100);
            var message = percent >= 90 ? "ممتاز، إنت فاهم الدرس وشروطه."
                : percent >= 70 ? "كويس جدًا. راجع الأخطاء اللي فوق وهتبقى تمام."
                : percent >= 50 ? "مش وحش، بس محتاج تراجع الشروط وعلامات الإعراب تاني."
                : "راجع الدرس من الأول وجرّب تاني.";
            var box = document.createElement("div");
            box.className = "lesson-result";
            var score = document.createElement("p");
            score.className = "lesson-score";
            score.innerHTML = "نتيجتك: <bdi>" + correct + "</bdi> من <bdi>" + TOTAL + "</bdi> (<bdi>" + percent + "٪</bdi>)";
            var line = document.createElement("p");
            line.textContent = message;
            var again = document.createElement("button");
            again.type = "button";
            again.className = "file-button is-compact";
            again.setAttribute("data-variant", "secondary");
            again.textContent = "جرّب تاني";
            again.addEventListener("click", reset);
            box.appendChild(score);
            box.appendChild(line);
            box.appendChild(again);
            quiz.appendChild(box);
        }

        function reset() {
            root.innerHTML = initialMarkup;
            init();
        }

        wordButtons.forEach(function (button, index) {
            button.addEventListener("click", function () {
                if (solved.indexOf(index) !== -1) return;
                if (selectedWord !== null) wordButtons[selectedWord].classList.remove("lesson-picked");
                selectedWord = index;
                button.classList.add("lesson-picked");
            });
        });

        reasonButtons.forEach(function (button, index) {
            button.addEventListener("click", function () {
                var used = MATCH.some(function (item, wordIndex) {
                    return item.reason === index && solved.indexOf(wordIndex) !== -1;
                });
                if (used) return;
                if (selectedWord === null) return;
                if (MATCH[selectedWord].reason === index) {
                    solved.push(selectedWord);
                    var wordButton = wordButtons[selectedWord];
                    wordButton.classList.remove("lesson-picked");
                    wordButton.classList.add("lesson-right");
                    var detail = document.createElement("span");
                    detail.className = "lesson-sub";
                    detail.textContent = MATCH[selectedWord].sentence;
                    wordButton.appendChild(detail);
                    button.classList.add("lesson-right");
                    selectedWord = null;
                    drawProgress();
                } else {
                    button.classList.add("lesson-wrong");
                    window.setTimeout(function () { button.classList.remove("lesson-wrong"); }, 1200);
                }
            });
        });

        mcqBoxes.forEach(function (box, questionIndex) {
            var options = Array.prototype.slice.call(box.querySelectorAll(".lesson-opts button"));
            options.forEach(function (button, optionIndex) {
                button.addEventListener("click", function () {
                    if (chosen[questionIndex] !== null) return;
                    chosen[questionIndex] = optionIndex;
                    var item = MCQS[questionIndex];
                    var right = optionIndex === item.answer;
                    options.forEach(function (option, index) {
                        if (index === item.answer) option.classList.add("lesson-right");
                        else if (index === optionIndex) option.classList.add("lesson-wrong");
                    });
                    feedback(box, right, (right ? "صح. " : "الإجابة الصحيحة: " + options[item.answer].textContent + ". ") + item.why);
                    drawProgress();
                });
            });
        });

        fillBoxes.forEach(function (box, fillIndex) {
            var input = box.querySelector(".lesson-input");
            var button = box.querySelector(".lesson-fill button");
            var item = FILLS[fillIndex];

            function check() {
                if (fillState[fillIndex] === "ok") return;
                var value = normalise(input.value);
                if (!value) return;
                var ok = item.answers.some(function (answer) { return normalise(answer) === value; });
                fillState[fillIndex] = ok ? "ok" : "no";
                if (ok) {
                    input.disabled = true;
                    button.disabled = true;
                    feedback(box, true, "صح. " + item.why);
                } else {
                    feedback(box, false, "مش صح. راجع شرط الكلمة وعلامة الإعراب وجرّب تاني.");
                }
                drawProgress();
            }

            button.addEventListener("click", check);
            input.addEventListener("keydown", function (event) {
                if (event.key === "Enter") {
                    event.preventDefault();
                    check();
                }
            });
        });

        drawProgress();
    }

    init();
})();
