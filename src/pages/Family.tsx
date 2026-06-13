import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { MEMBER_AVATARS } from '@/types';
import type { Member } from '@/types';
import {
  Home as HomeIcon,
  Plus,
  Copy,
  LogOut,
  Check,
  X,
  UserPlus,
  Users,
  ChevronRight,
  Crown,
  Trash2,
} from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 300 } },
};

export function Family() {
  const {
    family,
    currentMemberId,
    createFamily,
    joinFamily,
    leaveFamily,
    addMember,
    removeMember,
    switchMember,
    getCurrentMember,
    getMemberById,
    stockIngredients,
  } = useStore();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);

  const currentMember = getCurrentMember();

  const getMemberIngredientCount = (memberId: string) =>
    stockIngredients.filter((s) => s.addedByMemberId === memberId).length;

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code).catch(() => {});
  };

  if (!family) {
    return (
      <div className="min-h-screen pb-28">
        <div className="max-w-lg mx-auto px-4 pt-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div variants={itemVariants} className="mb-8">
              <h1 className="font-display text-3xl mb-1">
                🏠 <span className="text-gradient">家庭空间</span>
              </h1>
              <p className="text-sm text-gray-500">
                创建或加入家庭，多人共管冰箱食材
              </p>
            </motion.div>

            <motion.div variants={itemVariants} className="space-y-4">
              <button
                onClick={() => setShowCreateModal(true)}
                className="w-full card p-6 text-left hover:shadow-float hover:-translate-y-1 transition-all group"
              >
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-400 flex items-center justify-center text-white text-3xl shadow-float">
                    🏗️
                  </div>
                  <div className="flex-1">
                    <h3 className="font-display text-lg text-gray-800 mb-1">
                      创建家庭
                    </h3>
                    <p className="text-sm text-gray-500">
                      创建一个家庭空间，生成邀请码分享给家人加入
                    </p>
                  </div>
                  <ChevronRight className="text-gray-400 group-hover:text-brand-500 mt-1" size={20} />
                </div>
              </button>

              <button
                onClick={() => setShowJoinModal(true)}
                className="w-full card p-6 text-left hover:shadow-float hover:-translate-y-1 transition-all group"
              >
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white text-3xl shadow-float">
                    🤝
                  </div>
                  <div className="flex-1">
                    <h3 className="font-display text-lg text-gray-800 mb-1">
                      加入家庭
                    </h3>
                    <p className="text-sm text-gray-500">
                      输入邀请码加入已有的家庭空间
                    </p>
                  </div>
                  <ChevronRight className="text-gray-400 group-hover:text-brand-500 mt-1" size={20} />
                </div>
              </button>
            </motion.div>

            <motion.div variants={itemVariants} className="mt-8 card p-5 bg-gradient-to-r from-blue-50 to-indigo-50">
              <div className="flex items-start gap-3">
                <div className="text-3xl">💡</div>
                <div className="flex-1 text-sm text-gray-600">
                  <p className="font-medium text-gray-800 mb-1">什么是家庭空间？</p>
                  <ul className="space-y-1 text-xs text-gray-500">
                    <li>• 家庭成员各自添加食材，查看全组库存</li>
                    <li>• 每人只能删除自己添加的食材</li>
                    <li>• 临期食材按成员标注，责任归属清晰</li>
                    <li>• 推荐菜谱时优先推荐含你食材的菜</li>
                  </ul>
                </div>
              </div>
            </motion.div>
          </motion.div>

          <AnimatePresence>
            {showCreateModal && (
              <CreateFamilyModal
                onClose={() => setShowCreateModal(false)}
                onCreate={(name, myName) => {
                  createFamily(name, myName);
                  setShowCreateModal(false);
                }}
              />
            )}
            {showJoinModal && (
              <JoinFamilyModal
                onClose={() => setShowJoinModal(false)}
                onJoin={(code, myName) => {
                  joinFamily(code, myName);
                  setShowJoinModal(false);
                }}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-28">
      <div className="max-w-lg mx-auto px-4 pt-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants} className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <h1 className="font-display text-3xl">
                🏠 <span className="text-gradient">{family.name}</span>
              </h1>
              <button
                onClick={() => leaveFamily()}
                className="text-xs text-gray-400 hover:text-danger transition-colors flex items-center gap-1"
              >
                <LogOut size={14} />
                退出家庭
              </button>
            </div>
            {currentMember && (
              <p className="text-sm text-gray-500">
                当前身份：<span className="text-brand-500 font-medium">{currentMember.avatar} {currentMember.name}</span>
              </p>
            )}
          </motion.div>

          <motion.div variants={itemVariants} className="card p-5 mb-6 bg-gradient-to-r from-brand-50 to-amber-50">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <HomeIcon size={16} className="text-brand-500" />
                邀请码
              </div>
              <button
                onClick={() => handleCopyCode(family.inviteCode)}
                className="text-xs text-brand-500 font-medium flex items-center gap-1 hover:text-brand-600 transition-colors"
              >
                <Copy size={12} />
                复制
              </button>
            </div>
            <div className="flex items-center justify-center gap-3 py-3">
              {family.inviteCode.split('').map((char, i) => (
                <span
                  key={i}
                  className="w-10 h-12 rounded-xl bg-white border-2 border-brand-200 flex items-center justify-center font-display text-2xl text-brand-600 shadow-sm"
                >
                  {char}
                </span>
              ))}
            </div>
            <p className="text-xs text-gray-400 text-center mt-1">
              分享此邀请码，家人即可加入
            </p>
          </motion.div>

          <motion.div variants={itemVariants} className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-lg text-gray-800 flex items-center gap-2">
                <Users size={18} className="text-brand-500" />
                家庭成员
                <span className="chip-blue">{family.members.length}</span>
              </h2>
              <button
                onClick={() => setShowAddMemberModal(true)}
                className="text-xs text-brand-500 font-medium flex items-center gap-1 hover:text-brand-600 transition-colors"
              >
                <UserPlus size={14} />
                添加
              </button>
            </div>
            <div className="space-y-2">
              <AnimatePresence mode="popLayout">
                {family.members.map((member, idx) => {
                  const isCurrent = member.id === currentMemberId;
                  const ingredientCount = getMemberIngredientCount(member.id);
                  return (
                    <MemberCard
                      key={member.id}
                      member={member}
                      isCurrent={isCurrent}
                      ingredientCount={ingredientCount}
                      isFirst={idx === 0}
                      canRemove={family.members.length > 1}
                      onSwitch={() => switchMember(member.id)}
                      onRemove={() => removeMember(member.id)}
                    />
                  );
                })}
              </AnimatePresence>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="card p-5">
            <h3 className="font-display text-lg text-gray-800 mb-3 flex items-center gap-2">
              📊 食材分布
            </h3>
            {family.members.map((member) => {
              const count = getMemberIngredientCount(member.id);
              const total = stockIngredients.length;
              const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={member.id} className="flex items-center gap-3 mb-3 last:mb-0">
                  <span className="text-2xl">{member.avatar}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700 truncate">
                        {member.name}
                      </span>
                      <span className="text-xs text-gray-400">
                        {count}种 · {percentage}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-cream-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                        className={`h-full rounded-full ${
                          member.id === currentMemberId
                            ? 'bg-gradient-to-r from-brand-500 to-brand-400'
                            : 'bg-gradient-to-r from-blue-400 to-indigo-400'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
            {stockIngredients.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">还没有食材，去添加吧～</p>
            )}
          </motion.div>
        </motion.div>

        <AnimatePresence>
          {showAddMemberModal && (
            <AddMemberModal
              onClose={() => setShowAddMemberModal(false)}
              onAdd={(name) => {
                addMember(name);
                setShowAddMemberModal(false);
              }}
              existingCount={family.members.length}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function MemberCard({
  member,
  isCurrent,
  ingredientCount,
  isFirst,
  canRemove,
  onSwitch,
  onRemove,
}: {
  member: Member;
  isCurrent: boolean;
  ingredientCount: number;
  isFirst: boolean;
  canRemove: boolean;
  onSwitch: () => void;
  onRemove: () => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className={`card p-4 flex items-center gap-3 transition-all ${
        isCurrent
          ? 'border-brand-300 bg-gradient-to-r from-brand-50/50 to-white shadow-float'
          : ''
      }`}
    >
      <div className="text-3xl">{member.avatar}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-gray-800 truncate">{member.name}</span>
          {isFirst && (
            <span className="chip-yellow !py-0 flex items-center gap-0.5">
              <Crown size={10} /> 创建者
            </span>
          )}
          {isCurrent && (
            <span className="chip-green !py-0">当前</span>
          )}
        </div>
        <span className="text-xs text-gray-400">
          {ingredientCount} 种食材
        </span>
      </div>
      <div className="flex items-center gap-2">
        {!isCurrent && (
          <button
            onClick={onSwitch}
            className="text-xs text-brand-500 font-medium px-3 py-1.5 rounded-full bg-brand-50 hover:bg-brand-100 transition-colors"
          >
            切换
          </button>
        )}
        {!isCurrent && canRemove && (
          <button
            onClick={onRemove}
            className="w-8 h-8 rounded-full hover:bg-danger/10 text-gray-400 hover:text-danger flex items-center justify-center transition-colors"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </motion.div>
  );
}

function CreateFamilyModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (name: string, myName: string) => void;
}) {
  const [familyName, setFamilyName] = useState('');
  const [myName, setMyName] = useState('');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ type: 'spring', damping: 25 }}
        className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-sm p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display text-xl text-gray-800">🏗️ 创建家庭</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-cream-100 hover:bg-cream-200 flex items-center justify-center text-gray-500"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">家庭名称</label>
            <input
              type="text"
              value={familyName}
              onChange={(e) => setFamilyName(e.target.value)}
              placeholder="如：温馨小窝、吃货联盟..."
              className="w-full px-4 py-3 rounded-xl border-2 border-cream-200 focus:border-brand-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">你的昵称</label>
            <input
              type="text"
              value={myName}
              onChange={(e) => setMyName(e.target.value)}
              placeholder="如：大厨、小吃货..."
              className="w-full px-4 py-3 rounded-xl border-2 border-cream-200 focus:border-brand-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 btn-secondary">
            取消
          </button>
          <button
            onClick={() => onCreate(familyName || '我的家庭', myName || '我')}
            className="flex-1 btn-primary"
          >
            <Check size={18} /> 创建
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function JoinFamilyModal({
  onClose,
  onJoin,
}: {
  onClose: () => void;
  onJoin: (code: string, myName: string) => void;
}) {
  const [code, setCode] = useState('');
  const [myName, setMyName] = useState('');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ type: 'spring', damping: 25 }}
        className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-sm p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display text-xl text-gray-800">🤝 加入家庭</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-cream-100 hover:bg-cream-200 flex items-center justify-center text-gray-500"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">邀请码</label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 6))}
              placeholder="输入6位邀请码"
              maxLength={6}
              className="w-full px-4 py-3 rounded-xl border-2 border-cream-200 focus:border-brand-400 focus:outline-none text-center tracking-[0.5em] font-display text-xl"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">你的昵称</label>
            <input
              type="text"
              value={myName}
              onChange={(e) => setMyName(e.target.value)}
              placeholder="如：室友A、老爸..."
              className="w-full px-4 py-3 rounded-xl border-2 border-cream-200 focus:border-brand-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 btn-secondary">
            取消
          </button>
          <button
            onClick={() => onJoin(code, myName || '我')}
            disabled={code.length < 6}
            className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Check size={18} /> 加入
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function AddMemberModal({
  onClose,
  onAdd,
  existingCount,
}: {
  onClose: () => void;
  onAdd: (name: string) => void;
  existingCount: number;
}) {
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(
    MEMBER_AVATARS[existingCount % MEMBER_AVATARS.length]
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ type: 'spring', damping: 25 }}
        className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-sm p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display text-xl text-gray-800 flex items-center gap-2">
            <UserPlus size={22} /> 添加成员
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-cream-100 hover:bg-cream-200 flex items-center justify-center text-gray-500"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">选择头像</label>
            <div className="grid grid-cols-5 gap-2">
              {MEMBER_AVATARS.map((avatar) => (
                <button
                  key={avatar}
                  onClick={() => setSelectedAvatar(avatar)}
                  className={`aspect-square rounded-xl text-2xl flex items-center justify-center transition-all ${
                    selectedAvatar === avatar
                      ? 'bg-brand-100 border-2 border-brand-400 scale-110'
                      : 'bg-cream-50 hover:bg-cream-100'
                  }`}
                >
                  {avatar}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">成员昵称</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="如：室友B、老妈..."
              className="w-full px-4 py-3 rounded-xl border-2 border-cream-200 focus:border-brand-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 btn-secondary">
            取消
          </button>
          <button
            onClick={() => onAdd(name || `成员${existingCount + 1}`)}
            className="flex-1 btn-primary"
          >
            <Plus size={18} /> 添加
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
