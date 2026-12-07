
/* =========================================
   LILYWIT - Main JavaScript
   Website: Eyewear & Optical Boutique
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // 1. Mobile Navigation
    const menuToggle = document.getElementById("menuToggle");
    const navMenu = document.getElementById("navMenu");

    if (menuToggle && navMenu) {

        menuToggle.addEventListener("click", function () {
            const isOpen = navMenu.classList.toggle("active");

            menuToggle.setAttribute("aria-expanded", isOpen);
            menuToggle.setAttribute(
                "aria-label",
                isOpen ? "关闭导航菜单" : "打开导航菜单"
            );
        });

        // Close menu after clicking a navigation link
        navMenu.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                navMenu.classList.remove("active");
                menuToggle.setAttribute("aria-expanded", "false");
                menuToggle.setAttribute("aria-label", "打开导航菜单");
            });
        });

        // Close menu when clicking outside
        document.addEventListener("click", function (event) {
            if (
                !navMenu.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                navMenu.classList.remove("active");
                menuToggle.setAttribute("aria-expanded", "false");
                menuToggle.setAttribute("aria-label", "打开导航菜单");
            }
        });
    }

    // 2. Smooth Scrolling
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
        link.addEventListener("click", function (event) {
            const targetId = this.getAttribute("href");

            if (targetId === "#") return;

            const target = document.querySelector(targetId);

            if (target) {
                event.preventDefault();

                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        });
    });

    // 3. Footer Current Year
    const yearElement = document.getElementById("currentYear");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

});





/* =========================================
   LILYWIT APPOINTMENT BOOKING SYSTEM
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const bookingForm = document.getElementById("bookingForm");

    if (!bookingForm) return;

    const bookingDate = document.getElementById("bookingDate");
    const bookingResult = document.getElementById("bookingResult");
    const bookingCode = document.getElementById("bookingCode");
    const bookingSummary = document.getElementById("bookingSummary");

    const copyCodeButton = document.getElementById("copyBookingCode");
    const copyDetailsButton = document.getElementById("copyBookingDetails");

    const smsButton = document.getElementById("bookingSms");
    const callButton = document.getElementById("bookingCall");

    /*
       请在门店确认电话号码后填写。
       例如：+8613813922322
       未确认之前保持空字符串，短信和电话按钮不会显示。
    */
    const STORE_PHONE = "";

    let currentBookingDetails = "";

    // 获取本地日期，避免 UTC 时区造成日期偏差
    function getLocalDateString() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // 不允许选择过去的日期
    bookingDate.min = getLocalDateString();

    // 生成预约编号
    function generateBookingCode() {
        const date = getLocalDateString().replaceAll("-", "");

        let randomNumber;

        if (window.crypto && window.crypto.getRandomValues) {
            const randomArray = new Uint32Array(1);
            window.crypto.getRandomValues(randomArray);
            randomNumber = randomArray[0] % 1000000;
        } else {
            randomNumber = Math.floor(Math.random() * 1000000);
        }

        const randomText = String(randomNumber).padStart(6, "0");

        return `LW-${date}-${randomText}`;
    }

    // 复制文字
    async function copyText(text, button, originalText) {
        try {
            await navigator.clipboard.writeText(text);

            button.textContent = "复制成功 ✓";

            setTimeout(function () {
                button.textContent = originalText;
            }, 2000);

        } catch (error) {

            // 兼容部分不支持 Clipboard API 的浏览器
            const textArea = document.createElement("textarea");

            textArea.value = text;
            textArea.style.position = "fixed";
            textArea.style.opacity = "0";

            document.body.appendChild(textArea);

            textArea.select();

            try {
                document.execCommand("copy");
                button.textContent = "复制成功 ✓";
            } catch (copyError) {
                button.textContent = "请手动复制";
            }

            document.body.removeChild(textArea);

            setTimeout(function () {
                button.textContent = originalText;
            }, 2000);
        }
    }

    // 提交预约申请
    bookingForm.addEventListener("submit", function (event) {

        event.preventDefault();

        if (!bookingForm.reportValidity()) {
            return;
        }

        const name = document.getElementById("bookingName").value.trim();
        const phone = document.getElementById("bookingPhone").value.trim();
        const date = bookingDate.value;
        const time = document.getElementById("bookingTime").value;
        const message = document.getElementById("bookingMessage").value.trim();

        // 基本电话号码格式检查，兼容国际区号
        const phonePattern = /^\+?[\d\s()-]{6,20}$/;

        if (!phonePattern.test(phone)) {
            alert("请输入有效的联系电话。");
            return;
        }

        if (date < getLocalDateString()) {
            alert("预约日期不能早于今天。");
            return;
        }

        const code = generateBookingCode();

        const booking = {
            code: code,
            name: name,
            phone: phone,
            date: date,
            time: time,
            message: message
        };

        bookingCode.textContent = code;

        currentBookingDetails =
            "LILYWIT 预约申请\n" +
            "预约编号：" + booking.code + "\n" +
            "姓名：" + booking.name + "\n" +
            "联系电话：" + booking.phone + "\n" +
            "预约日期：" + booking.date + "\n" +
            "预约时段：" + booking.time + "\n" +
            "预约需求：" + (booking.message || "未填写") + "\n" +
            "备注：此为预约申请，具体安排以门店确认为准。";

        bookingSummary.innerHTML = "";

        const summaryLines = [
            ["姓名", booking.name],
            ["联系电话", booking.phone],
            ["预约日期", booking.date],
            ["预约时段", booking.time],
            ["预约需求", booking.message || "未填写"]
        ];

        summaryLines.forEach(function (item) {
            const line = document.createElement("p");
            const label = document.createElement("strong");

            label.textContent = item[0] + "：";

            line.appendChild(label);
            line.appendChild(document.createTextNode(item[1]));

            bookingSummary.appendChild(line);
        });

        // 显示预约结果
        bookingResult.hidden = false;

        // 配置短信联系
        if (STORE_PHONE) {
            const smsMessage = encodeURIComponent(currentBookingDetails);

            smsButton.href = "sms:" + STORE_PHONE + "?body=" + smsMessage;
            smsButton.hidden = false;

            // 配置电话联系
            callButton.href = "tel:" + STORE_PHONE;
            callButton.hidden = false;
        } else {
            smsButton.hidden = true;
            callButton.hidden = true;
        }

        // 滚动到预约结果
        bookingResult.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    });

    // 复制预约编号
    copyCodeButton.addEventListener("click", function () {
        copyText(
            bookingCode.textContent,
            copyCodeButton,
            "复制预约编号"
        );
    });

    // 复制完整预约信息
    copyDetailsButton.addEventListener("click", function () {
        copyText(
            currentBookingDetails,
            copyDetailsButton,
            "复制完整预约信息"
        );
    });

});
