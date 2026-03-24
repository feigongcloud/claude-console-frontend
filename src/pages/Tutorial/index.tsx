import { useState } from 'react'
import { Button, Card, Space, Tag, Collapse, message } from 'antd'
import { CopyOutlined, CheckOutlined, AppleOutlined, WindowsOutlined, CodeOutlined } from '@ant-design/icons'
import './Tutorial.css'

type OS = 'windows' | 'macos' | 'linux'

const { Panel } = Collapse

export default function Tutorial() {
  const [selectedOS, setSelectedOS] = useState<OS>('macos')
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedCode(id)
      message.success('已复制到剪贴板')
      setTimeout(() => setCopiedCode(null), 2000)
    })
  }

  const CodeBlock = ({ code, language = 'Terminal', id }: { code: string; language?: string; id: string }) => (
    <div className="code-block">
      <div className="code-header">
        <span className="code-language">{language}</span>
        <Button
          size="small"
          type="text"
          icon={copiedCode === id ? <CheckOutlined /> : <CopyOutlined />}
          onClick={() => handleCopy(code, id)}
        >
          {copiedCode === id ? '已复制' : '复制'}
        </Button>
      </div>
      <pre className="code-content">
        <code>{code}</code>
      </pre>
    </div>
  )

  return (
    <div className="tutorial-page">
      <div className="page-header">
        <h1>使用教程</h1>
        <p className="page-description">跟着教程轻松安装配置 Claude Code。</p>
      </div>

      {/* OS Selector */}
      <Card className="selector-card">
        <Space size="middle" wrap>
          <Button
            size="large"
            icon={<WindowsOutlined />}
            className={selectedOS === 'windows' ? 'os-button-active' : ''}
            onClick={() => setSelectedOS('windows')}
          >
            Windows
          </Button>
          <Button
            size="large"
            icon={<AppleOutlined />}
            className={selectedOS === 'macos' ? 'os-button-active' : ''}
            onClick={() => setSelectedOS('macos')}
          >
            macOS
          </Button>
          <Button
            size="large"
            icon={<CodeOutlined />}
            className={selectedOS === 'linux' ? 'os-button-active' : ''}
            onClick={() => setSelectedOS('linux')}
          >
            Linux / WSL2
          </Button>
        </Space>
      </Card>

      {/* Tutorial Content */}
      <div className="tutorial-content">
        <div className="tutorial-header">
          <h2>
            <div className="ai-icon ai-icon-claude ai-icon-small">C</div>
            Claude Code 使用教程
          </h2>
          <p>跟着这个教程,你可以轻松在自己的电脑上安装并使用 Claude Code。</p>
        </div>

        {/* Quick Fix Alert */}
        <Card className="alert-card alert-info">
          <h3>已安装但遇到 401 等问题?</h3>
          <p>
            如果你已经安装了 Claude Code,但遇到了 <Tag>401 Unauthorized</Tag> 、<Tag>连接失败</Tag> 或其他 <Tag>认证问题</Tag>,强烈建议:
          </p>
          <Button type="primary" href="#step-env-variables">
            直接跳转到"设置环境变量"步骤
          </Button>
        </Card>

        {/* Step 1: Install Node.js */}
        <div className="tutorial-step" id="step-nodejs">
          <div className="step-header">
            <span className="step-number">1</span>
            <h3>安装 Node.js 环境</h3>
          </div>
          <p className="step-description">Claude Code 需要 Node.js 环境才能运行。</p>

          {selectedOS === 'macos' && (
            <>
              <h4>macOS 安装方法</h4>
              <div className="method-section">
                <h5>方法一:使用 Homebrew(推荐)</h5>
                <p>如果你已经安装了 Homebrew,使用它安装 Node.js 会更方便:</p>
                <CodeBlock
                  id="node-brew"
                  code={`# 更新 Homebrew
brew update

# 安装 Node.js
brew install node`}
                />
              </div>

              <div className="method-section">
                <h5>方法二:官网下载</h5>
                <ol>
                  <li>访问 <a href="https://nodejs.org/" target="_blank" rel="noopener noreferrer">https://nodejs.org/</a></li>
                  <li>下载适合 macOS 的 LTS 版本</li>
                  <li>打开下载的 <code>.pkg</code> 文件</li>
                  <li>按照安装程序指引完成安装</li>
                </ol>
              </div>

              <Card className="note-card">
                <h5>macOS 注意事项</h5>
                <ul>
                  <li>如果遇到权限问题,可能需要使用 <code>sudo</code></li>
                  <li>首次运行可能需要在系统偏好设置中允许</li>
                  <li>建议使用 Terminal 或 iTerm2</li>
                </ul>
              </Card>
            </>
          )}

          {selectedOS === 'windows' && (
            <>
              <h4>Windows 安装方法</h4>
              <ol>
                <li>访问 <a href="https://nodejs.org/" target="_blank" rel="noopener noreferrer">https://nodejs.org/</a></li>
                <li>下载适合 Windows 的 LTS 版本</li>
                <li>运行安装程序,按照向导完成安装</li>
                <li>确保勾选"Add to PATH"选项</li>
              </ol>
            </>
          )}

          {selectedOS === 'linux' && (
            <>
              <h4>Linux 安装方法</h4>
              <CodeBlock
                id="node-linux"
                code={`# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs

# Fedora/RHEL
sudo dnf install nodejs npm`}
              />
            </>
          )}

          <h4>验证安装是否成功</h4>
          <p>安装完成后,打开 Terminal,输入以下命令:</p>
          <CodeBlock
            id="verify-node"
            code={`node --version
npm --version`}
          />
          <p>如果显示版本号,说明安装成功了!</p>
        </div>

        {/* Step 2: Install Claude Code */}
        <div className="tutorial-step" id="step-install">
          <div className="step-header">
            <span className="step-number">2</span>
            <h3>安装 Claude Code</h3>
          </div>

          <h4>安装 Claude Code</h4>
          <p>打开 Terminal,运行以下命令:</p>
          <CodeBlock
            id="install-claude"
            code={`# 全局安装 Claude Code
npm install -g @anthropic-ai/claude-code`}
          />

          {selectedOS === 'macos' && (
            <>
              <p>如果遇到权限问题,可以使用 sudo:</p>
              <CodeBlock
                id="install-sudo"
                code={`sudo npm install -g @anthropic-ai/claude-code`}
              />
            </>
          )}

          <h4>验证 Claude Code 安装</h4>
          <p>安装完成后,输入以下命令检查是否安装成功:</p>
          <CodeBlock
            id="verify-claude"
            code={`claude --version`}
          />
          <p>如果显示版本号,恭喜你!Claude Code 已经成功安装了。</p>
        </div>

        {/* Step 3: Environment Variables */}
        <div className="tutorial-step" id="step-env-variables">
          <div className="step-header">
            <span className="step-number">3</span>
            <h3>设置环境变量</h3>
          </div>

          <h4>配置 Claude Code 环境变量</h4>
          <p>为了让 Claude Code 连接到你的镜像服务,需要设置两个环境变量:</p>

          {/* <div className="method-section highlight-section">
            <h5>方法一:一键自动配置(推荐)</h5>
            <p className="method-subtitle">在 Terminal 中运行以下命令:</p>
            <CodeBlock
              id="auto-setup"
              code={`curl -fsSL https://aicoding.sh/sh/claude-code-setup-obfuscated.sh | bash -s "aicoding-YOUR_TOKEN_HERE"`}
            />
            <Tag color="blue">已自动填入你的 Token,可以直接复制使用</Tag>

            <Collapse ghost className="faq-collapse">
              <Panel header="为什么推荐?" key="1">
                <ul>
                  <li><strong>自动检测系统</strong>: 支持 macOS、Linux、WSL2,自动识别 Shell 类型</li>
                  <li><strong>解决冲突</strong>: 自动处理多数环境和其他 mirror 的配置冲突</li>
                  <li><strong>安全备份</strong>: 自动备份现有配置,可随时回滚</li>
                  <li><strong>完整配置</strong>: 一次性配置所有必需的环境变量和文件</li>
                </ul>
              </Panel>
              <Panel header="脚本执行后会做什么?" key="2">
                <ol>
                  <li>检测操作系统和 Shell 类型(bash/zsh/fish)</li>
                  <li>自动备份现有配置文件</li>
                  <li>清理旧的环境变量配置</li>
                  <li>写入新的环境变量</li>
                  <li>更新 Claude 配置文件</li>
                  <li>验证配置并显示下一步指引</li>
                </ol>
              </Panel>
              <Panel header="脚本执行完成后需要做什么?" key="3">
                <p>请重新加载 Shell 配置或重启终端:</p>
                <CodeBlock
                  id="reload-shell"
                  code={`# 对于 zsh (macOS 默认)
source ~/.zshrc

# 对于 bash
source ~/.bash_profile`}
                />
              </Panel>
            </Collapse>
          </div> */}

          <div className="method-section">
            <h5>方法一:临时设置(当前会话)</h5>

            {(selectedOS === 'macos' || selectedOS === 'linux') && (
              <>
                <p>在 Terminal 中运行以下命令:</p>
                <CodeBlock
                  id="temp-setup-unix"
                  code={`export ANTHROPIC_BASE_URL="https://cc.vdnlink.cn"
export ANTHROPIC_AUTH_TOKEN="vdncoding-YOUR_TOKEN_HERE"`}
                />
                <Tag color="orange">已自动填入你的 Token</Tag>
              </>
            )}

            {selectedOS === 'windows' && (
              <>
                <p><strong>方式 1: 使用 PowerShell (推荐)</strong></p>
                <p>在 PowerShell 中运行以下命令:</p>
                <CodeBlock
                  id="temp-setup-powershell"
                  language="PowerShell"
                  code={`$env:ANTHROPIC_BASE_URL="https://cc.vdnlink.cn"
$env:ANTHROPIC_AUTH_TOKEN="vdncoding-YOUR_TOKEN_HERE"`}
                />

                <p style={{ marginTop: '16px' }}><strong>方式 2: 使用命令提示符 (CMD)</strong></p>
                <p>在命令提示符中运行以下命令:</p>
                <CodeBlock
                  id="temp-setup-cmd"
                  language="CMD"
                  code={`set ANTHROPIC_BASE_URL=https://cc.vdnlink.cn
set ANTHROPIC_AUTH_TOKEN=vdncoding-YOUR_TOKEN_HERE`}
                />
                <Tag color="orange">已自动填入你的 Token</Tag>
                <Card className="note-card" style={{ marginTop: '12px' }}>
                  <p>⚠️ <strong>注意</strong>: 临时设置只在当前窗口有效,关闭窗口后需要重新设置。建议使用"方法二:永久设置"。</p>
                </Card>
              </>
            )}
          </div>

          <div className="method-section">
            <h5>方法二:永久设置</h5>
            <p>编辑你的 shell 配置文件:</p>

            {selectedOS === 'macos' && (
              <>
                <CodeBlock
                  id="permanent-zsh"
                  code={`# 对于 zsh (macOS 默认)
echo 'export ANTHROPIC_BASE_URL="https://cc.vdnlink.cn"' >> ~/.zshrc
echo 'export ANTHROPIC_AUTH_TOKEN="vdncoding-YOUR_TOKEN_HERE"' >> ~/.zshrc
source ~/.zshrc`}
                />
                <CodeBlock
                  id="permanent-bash"
                  code={`# 对于 bash
echo 'export ANTHROPIC_BASE_URL="https://cc.vdnlink.cn"' >> ~/.bash_profile
echo 'export ANTHROPIC_AUTH_TOKEN="vdncoding-YOUR_TOKEN_HERE"' >> ~/.bash_profile
source ~/.bash_profile`}
                />
              </>
            )}

            {selectedOS === 'linux' && (
              <CodeBlock
                id="permanent-linux"
                code={`# 对于 bash (默认)
echo 'export ANTHROPIC_BASE_URL="https://cc.vdnlink.cn"' >> ~/.bashrc
echo 'export ANTHROPIC_AUTH_TOKEN="vdncoding-YOUR_TOKEN_HERE"' >> ~/.bashrc
source ~/.bashrc`}
              />
            )}

            {selectedOS === 'windows' && (
              <div className="note-card">
                <p>Windows 用户需要在系统设置中添加环境变量:</p>
                <ol>
                  <li>打开"系统属性" → "高级" → "环境变量"</li>
                  <li>在"用户变量"中点击"新建"</li>
                  <li>添加以下两个环境变量:
                    <ul>
                      <li>变量名: <code>ANTHROPIC_BASE_URL</code>, 值: <code>https://cc.vdnlink.cn</code></li>
                      <li>变量名: <code>ANTHROPIC_AUTH_TOKEN</code>, 值: <code>vdn-YOUR_TOKEN_HERE</code></li>
                    </ul>
                  </li>
                  <li>点击"确定"保存</li>
                </ol>
              </div>
            )}
          </div>
        </div>

        {/* Step 4: Start Using */}
        <div className="tutorial-step" id="step-usage">
          <div className="step-header">
            <span className="step-number">4</span>
            <h3>开始使用 Claude Code</h3>
          </div>

          <p>现在你可以开始使用 Claude Code 了!</p>

          {selectedOS === 'windows' && (
            <Card className="note-card">
              <p>⚠️ <strong>Windows 用户注意</strong>:</p>
              <ul>
                <li>如果使用了临时设置环境变量的方式,请在<strong>同一个窗口</strong>中运行 claude 命令</li>
                <li>如果使用了永久设置,请<strong>重新打开</strong>一个新的 PowerShell 或 CMD 窗口</li>
                <li>推荐使用 PowerShell 而不是 CMD,体验更好</li>
              </ul>
            </Card>
          )}

          <h4>启动 Claude Code</h4>
          <CodeBlock
            id="start-claude"
            code={`claude`}
          />

          <h4>在特定项目中使用</h4>
          {selectedOS === 'windows' ? (
            <CodeBlock
              id="project-claude-win"
              language="PowerShell"
              code={`# 进入你的项目目录
cd C:\\path\\to\\your\\project

# 启动 Claude Code
claude`}
            />
          ) : (
            <CodeBlock
              id="project-claude"
              code={`# 进入你的项目目录
cd /path/to/your/project

# 启动 Claude Code
claude`}
            />
          )}
        </div>

        {/* Common Issues */}
        {selectedOS === 'macos' && (
          <div className="tutorial-step">
            <h3>macOS 常见问题解决</h3>
            <Collapse className="faq-collapse">
              <Panel header="安装时提示权限错误" key="1">
                <p>尝试以下解决方法:</p>
                <ul>
                  <li>使用 sudo 安装: <code>sudo npm install -g @anthropic-ai/claude-code</code></li>
                  <li>或者配置 npm 使用用户目录: <code>npm config set prefix ~/.npm-global</code></li>
                </ul>
              </Panel>
              <Panel header="macOS 安全设置阻止运行" key="2">
                <p>如果系统阻止运行 Claude Code:</p>
                <ol>
                  <li>打开"系统偏好设置" → "安全性与隐私"</li>
                  <li>点击"仍要打开"或"允许"</li>
                  <li>或者在 Terminal 中运行: <code>sudo spctl --master-disable</code></li>
                </ol>
              </Panel>
              <Panel header="环境变量不生效" key="3">
                <p>检查以下几点:</p>
                <ul>
                  <li>确认修改了正确的配置文件(.zshrc 或 .bash_profile)</li>
                  <li>重新启动 Terminal</li>
                  <li>验证设置: <code>echo $ANTHROPIC_BASE_URL</code></li>
                </ul>
              </Panel>
            </Collapse>
          </div>
        )}

        {selectedOS === 'windows' && (
          <div className="tutorial-step">
            <h3>Windows 常见问题解决</h3>
            <Collapse className="faq-collapse">
              <Panel header="找不到 'claude' 命令" key="1">
                <p>尝试以下解决方法:</p>
                <ul>
                  <li>确认安装时勾选了"Add to PATH"选项</li>
                  <li>重新打开 PowerShell 或 CMD 窗口</li>
                  <li>检查 npm 全局安装路径是否在 PATH 中: <code>npm config get prefix</code></li>
                  <li>手动将 npm 全局路径添加到系统 PATH 环境变量</li>
                </ul>
              </Panel>
              <Panel header="环境变量不生效" key="2">
                <p>检查以下几点:</p>
                <ul>
                  <li>确认在"用户变量"或"系统变量"中正确添加了环境变量</li>
                  <li><strong>重新打开</strong> PowerShell 或 CMD 窗口（环境变量需要重启窗口才能生效）</li>
                  <li>验证设置 (PowerShell): <code>echo $env:ANTHROPIC_BASE_URL</code></li>
                  <li>验证设置 (CMD): <code>echo %ANTHROPIC_BASE_URL%</code></li>
                </ul>
              </Panel>
              <Panel header="PowerShell 执行策略错误" key="3">
                <p>如果遇到"无法加载文件,因为在此系统上禁止运行脚本"错误:</p>
                <ol>
                  <li>以管理员身份打开 PowerShell</li>
                  <li>运行: <code>Set-ExecutionPolicy RemoteSigned -Scope CurrentUser</code></li>
                  <li>输入 Y 确认</li>
                </ol>
              </Panel>
              <Panel header="401 Unauthorized 错误" key="4">
                <p>如果遇到 401 认证错误:</p>
                <ul>
                  <li>确认环境变量设置正确,Token 值没有多余的空格或引号</li>
                  <li>确认已经<strong>重新打开</strong>窗口使环境变量生效</li>
                  <li>尝试直接在命令中查看环境变量值,确保已设置</li>
                </ul>
              </Panel>
            </Collapse>
          </div>
        )}

        {selectedOS === 'linux' && (
          <div className="tutorial-step">
            <h3>Linux 常见问题解决</h3>
            <Collapse className="faq-collapse">
              <Panel header="安装时提示权限错误" key="1">
                <p>尝试以下解决方法:</p>
                <ul>
                  <li>使用 sudo 安装: <code>sudo npm install -g @anthropic-ai/claude-code</code></li>
                  <li>或者配置 npm 使用用户目录: <code>npm config set prefix ~/.npm-global</code>，然后将 <code>~/.npm-global/bin</code> 添加到 PATH</li>
                </ul>
              </Panel>
              <Panel header="找不到 'claude' 命令" key="2">
                <p>检查以下几点:</p>
                <ul>
                  <li>确认 npm 全局 bin 目录在 PATH 中: <code>echo $PATH</code></li>
                  <li>查看 npm 全局路径: <code>npm config get prefix</code></li>
                  <li>将 npm bin 目录添加到 PATH: <code>export PATH="$(npm config get prefix)/bin:$PATH"</code></li>
                </ul>
              </Panel>
              <Panel header="环境变量不生效" key="3">
                <p>检查以下几点:</p>
                <ul>
                  <li>确认修改了正确的配置文件(.bashrc 或 .zshrc)</li>
                  <li>重新加载配置: <code>source ~/.bashrc</code> 或重启终端</li>
                  <li>验证设置: <code>echo $ANTHROPIC_BASE_URL</code></li>
                </ul>
              </Panel>
            </Collapse>
          </div>
        )}

        {/* Success Message */}
        <Card className="success-card">
          <h3>🎉 恭喜你!</h3>
          <p>你已经成功安装并配置了 Claude Code,现在可以开始享受 AI 编程助手带来的便利了。</p>
          <p>如果在使用过程中遇到任何问题,可以查看官方文档或联系技术人员。</p>
        </Card>
      </div>
    </div>
  )
}
