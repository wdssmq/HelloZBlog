(() => {
  "use strict";
  function $n(e) {
    return document.querySelector(e);
  }
  function $na(e) {
    return document.querySelectorAll(e);
  }
  // 取条目自身的文字；顶层条目的 <p> 里还嵌着子级链接，只取其中的 <a>
  function getItemText(el) {
    const link = el.querySelector(":scope > a");
    if (link) {
      return link.innerText;
    }
    const p = el.querySelector(":scope > p");
    if (!p) {
      return "";
    }
    const inner = p.querySelector("a") || p;
    return inner.innerText;
  }

  // 从左侧列表获取多级标题
  function getTitleDef() {
    const titleMap = {
      r1: "",
      r2: "",
      r3: "",
    };
    const doOffset = (map, value) => {
      map.r1 = map.r2;
      map.r2 = map.r3;
      map.r3 = value;
    };
    const checkActive = (el, oFlag) => {
      // 顶层条目会多套一层 <p>，active 加在 <p> 上而不是 <li> 上
      if (el.classList.contains("active") || el.querySelector(":scope > p.active")) {
        oFlag.activeIsMe = true;
      }
      if (el.querySelector(".active") || oFlag.activeIsMe) {
        return true;
      }
      return false;
    };
    const checkH3 = (el, oFlag) => {
      let text = getItemText(el);
      // get id in location.hash
      const id = ((str) => {
        str = decodeURI(str);
        const reg = /id=(.*)/;
        const result = str.match(reg);
        return result ? result[1] : "";
      })(location.hash);
      if (id && id !== text) {
        text = id;
      }

      const $h3 = document.getElementById(text);
      if ($h3 && $h3.tagName === "H3") {
        oFlag.h3IsMe = true;
        return true;
      }
      return false;
    };
    const parseList = ($elList, mapKeyNum = 1) => {
      for (let i = 0; i < $elList.length; i++) {
        const $elCur = $elList[i];
        // const $elPrev = $elList[i - 1];
        const oFlag = {
          activeIsMe: false,
          h3IsMe: false,
        };
        if (checkActive($elCur, oFlag)) {
          let $elPick = $elCur;
          if (checkH3($elCur, oFlag) && oFlag.activeIsMe) {
            $elPick = $elCur.parentElement.previousElementSibling;
          }
          titleMap[`r${mapKeyNum}`] = getItemText($elPick);
          if (oFlag.activeIsMe) {
            if (oFlag.h3IsMe) {
              doOffset(titleMap, getItemText($elCur));
            }
            break;
          } else {
            parseList($elCur.querySelectorAll("ul>li"), mapKeyNum + 1);
          }
          break;
        }
      }
    };

    // 一级分类列表
    const $r1List = $na(".sidebar-nav>ul>li");
    parseList($r1List);

    // 拼接为字符串，跳过空层级
    titleMap.strTitle = [titleMap.r3, titleMap.r2, titleMap.r1]
      .filter((item) => item)
      .join(" - ");
    return titleMap;
  }

  function updateTitle() {
    const oNewTitle = getTitleDef();
    if (oNewTitle.strTitle) {
      document.title = oNewTitle.strTitle;
    }
  }

  // Docsify plugin functions
  function Anchor2Title(hook, vm) {
    hook.init(function () {
      // 初始化完成后调用，只调用一次，没有参数。
      window.onhashchange = () => {
        setTimeout(updateTitle, 137);
      };
    });
    hook.doneEach(updateTitle);
  }

  // Docsify plugin
  window.$docsify.plugins = [].concat(
    Anchor2Title,
    window.$docsify.plugins,
  );
})();
