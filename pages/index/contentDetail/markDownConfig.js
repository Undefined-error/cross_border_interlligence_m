// markdown-config.js
import MarkdownIt from 'markdown-it'
import markdownItFootnote from 'markdown-it-footnote'
import mdContainer from 'markdown-it-container'

const md = new MarkdownIt({
  html: true, // 允许 HTML (虽然此插件主要生成 tokens，但保持 true 通常是好的)
  linkify: true,
  typographer: true
}).use(markdownItFootnote)

md.use(mdContainer, ' hljs-center', {
  validate: function (params) {
    return true
  },
  render: function (tokens, idx) {
    if (tokens[idx].nesting === 1) {
      // console.log(`[hljs-center] token type: ${tokens[idx].type}, info: "${tokens[idx].info}"`)
      return correctByBug(tokens[idx].info)
    } else {
      return '</div>\n'
    }
  }
})
md.use(mdContainer, ' hljs-left', {
  validate: function (params) {
    return true
  },
  render: function (tokens, idx) {
    if (tokens[idx].nesting === 1) {
      // console.log(`[hljs-left] token type: ${tokens[idx].type}, info: "${tokens[idx].info}"`)
      return correctByBug(tokens[idx].info)
    } else {
      return '</div>\n'
    }
  }
})
md.use(mdContainer, ' hljs-right', {
  validate: function (params) {
    return true
  },
  render: function (tokens, idx) {
    if (tokens[idx].nesting === 1) {
      // console.log(`[hljs-right] token type: ${tokens[idx].type}, info: "${tokens[idx].info}"`)
      return correctByBug(tokens[idx].info)
    } else {
      return '</div>\n'
    }
  }
})
const correctByBug = data => {
  let result
  if (data == ' hljs-center') {
    result = '<div class="text-align-center">\n'
  }
  if (data == ' hljs-left') {
    result = '<div class="text-align-left">\n'
  }
  if (data == ' hljs-right') {
    result = '<div class="text-align-right">\n'
  }
  console.log(result, data)
  return result
}
import { jobStore } from '@/store/jobStore.js'
const aiQa = jobStore()

// 获取最新的问答数据
const getQa = () => {
  const qa = aiQa.messageList[aiQa.messageList.length - 1]
  qa.data_select.forEach(element => {
    if (element.file_name) {
      element.link =
        import.meta.env.VITE_APP_PREVIEW_FILE +
        '/preview/onlinePreview?url=' +
        encodeURIComponent(
          uni.arrayBufferToBase64(
            String.fromCharCode(...new TextEncoder().encode(import.meta.env.VITE_APP_FILE_STORAGE + '/workspace/all/' + element.file_name))
          )
        )
    }
  })

  return qa.data_select
}

// 添加h1~h3标签的class
md.renderer.rules.heading_open = (tokens, idx, options, env, self) => {
  const level = tokens[idx].tag.slice(1)
  const className = `custom-h${level}`
  return `<${tokens[idx].tag} class="${className}">\n`
}

//添加 pre 标签的class
md.renderer.rules.fence = (tokens, idx, options, env, self) => {
  const token = tokens[idx]
  const language = token.info.trim() || 'code'
  const code = token.content

  return `<pre class="custom-pre"><code class="language-${language}">${code}</code></pre>\n`
}

// 修改脚注引用链接的渲染规则
md.renderer.rules.footnote_ref = (tokens, idx, options, env, self) => {
  const footnoteId = tokens[idx].meta.id

  // 从当前消息上下文中拿到 data_select 数组（假设每条消息格式一致）
  const dataSelect = env.msgContext?.data_select || []
  dataSelect.forEach(element => {
    if (element.file_name) {
      element.link =
        import.meta.env.VITE_APP_PREVIEW_FILE +
        '/preview/onlinePreview?url=' +
        encodeURIComponent(
          uni.arrayBufferToBase64(
            String.fromCharCode(...new TextEncoder().encode(import.meta.env.VITE_APP_FILE_STORAGE + '/workspace/all/' + element.file_name))
          )
        )
    }
  })

  const link = dataSelect[footnoteId]?.link

  if (!link) {
    return `<sup class="footnote-ref">[${footnoteId + 1}]</sup>`
  }

  return `
    <span class="footnote-ref" data-link="${link}">
      <a 
        href="javascript:void(0);" 
        target="_blank" 
        rel="noopener noreferrer"
        class="custom_ref"
        onclick="return false;"
      >
        <span class='custom_ref_icon'></span>
        <span class="custom_ref_content">${footnoteId + 1}</span>
      </a>
    </span>
  `
}

// footnote-item
// 修改脚注列表项的渲染规则
md.renderer.rules.footnote_anchor = (tokens, idx, options, env, self) => {
  /* const tcpArr = getQa()
  const footnoteId = tokens[idx].meta.id
  const link = tcpArr[footnoteId].link

  if (!link) return ''

  return `
    <span class="custom-footnote-link">
      <a 
        href="${link}" 
        target="_blank" 
        rel="noopener noreferrer"
        style="text-decoration:none;color:#d0021b"
      >${footnoteId + 1}</a>
    </span>
  ` */
  return ''
}

// 添加tabel标签的class
md.renderer.rules.table_open = () => {
  return '<table class="custom-table">\n'
}

md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const token = tokens[idx]

  // 获取 href 属性值
  const hrefIndex = token.attrIndex('href')
  if (hrefIndex >= 0) {
    const href = token.attrs[hrefIndex][1]

    // 只处理外链，避免影响锚点跳转
    if (href && !href.startsWith('#')) {
      token.attrSet('target', '_blank')
      token.attrSet('rel', 'noopener noreferrer')
    }
  }

  return self.renderToken(tokens, idx, options)
}

md.renderer.rules.hr = () => {
  return '<hr class="custom-hr"/>\n'
}

// 处理p标签
md.renderer.rules.paragraph_open = () => {
  return '<p style="padding-bottom:12px">\n'
}

export default md
