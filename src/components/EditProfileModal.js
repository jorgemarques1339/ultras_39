import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import {
  X,
  Check,
  User,
  Camera,
  Image as ImageIcon,
  Sparkles,
  AlertCircle,
  Upload,
  RotateCcw,
} from 'lucide-react-native';
import { COLORS } from '../theme/colors';

export default function EditProfileModal({
  visible,
  onClose,
  user,
  onSaveUser,
  isDark = true,
}) {
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [customUrlMode, setCustomUrlMode] = useState(false);
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [error, setError] = useState('');
  const [avatarError, setAvatarError] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (visible && user) {
      setName(user.name || '');
      setAvatar(user.avatar || '');
      setCustomUrlInput(user.avatar || '');
      setError('');
      setAvatarError(false);
      setCustomUrlMode(false);
    }
  }, [visible, user]);

  const handleWebFileChange = (event) => {
    const file = event?.target?.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setError('');

    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        try {
          const size = 256;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          setAvatar(dataUrl);
          setAvatarError(false);
          setCustomUrlMode(false);
        } catch (_) {
          if (typeof reader.result === 'string') {
            setAvatar(reader.result);
            setAvatarError(false);
          }
        } finally {
          setIsUploading(false);
        }
      };
      img.onerror = () => {
        setError('Não foi possível ler a imagem selecionada.');
        setIsUploading(false);
      };
      img.src = reader.result;
    };
    reader.onerror = () => {
      setError('Erro ao carregar o ficheiro de imagem.');
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handlePickPhoto = async () => {
    if (Platform.OS === 'web') {
      fileInputRef.current?.click();
      return;
    }
    try {
      const ImagePicker = require('expo-image-picker');
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm?.granted) {
        setError('Permite o acesso à galeria para carregar uma foto.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.75,
        base64: true,
      });
      if (!res.canceled && res.assets?.[0]) {
        const asset = res.assets[0];
        const nextUri = asset.base64
          ? `data:image/jpeg;base64,${asset.base64}`
          : asset.uri;
        setAvatar(nextUri);
        setAvatarError(false);
      }
    } catch (_) {
      setCustomUrlMode(true);
    }
  };

  const handleResetToClubLogo = () => {
    setAvatar('');
    setCustomUrlInput('');
    setAvatarError(false);
    setCustomUrlMode(false);
  };

  const handleApplyCustomUrl = () => {
    const trimmed = customUrlInput.trim();
    if (trimmed) {
      setAvatar(trimmed);
      setAvatarError(false);
      setCustomUrlMode(false);
    }
  };

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Por favor introduz o teu nome.');
      return;
    }
    if (trimmedName.length < 2) {
      setError('O nome deve ter pelo menos 2 caracteres.');
      return;
    }

    onSaveUser({
      name: trimmedName,
      avatar: avatar.trim() || null,
    });
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />

        <View style={[styles.modalCard, !isDark && styles.modalCardLight]}>
          {/* Cabeçalho */}
          <View style={[styles.modalHeader, !isDark && styles.modalHeaderLight]}>
            <View style={styles.headerTitleRow}>
              <View style={styles.iconCircle}>
                <User size={18} color="#00E676" />
              </View>
              <View>
                <Text style={[styles.modalTitle, !isDark && styles.textDark]}>
                  Editar Perfil de Sócio
                </Text>
                <Text style={[styles.modalSubtitle, !isDark && styles.textMutedDark]}>
                  Atualiza o teu nome e avatar oficial
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={[styles.closeBtn, !isDark && styles.closeBtnLight]}
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <X size={18} color={isDark ? COLORS.textMuted : '#7A9184'} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.modalBody}
            contentContainerStyle={styles.modalBodyContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Pré-visualização do Avatar e Nome */}
            <View style={[styles.previewSection, !isDark && styles.previewSectionLight]}>
              <View style={styles.previewAvatarWrapper}>
                {avatar && !avatarError ? (
                  <Image
                    source={{ uri: avatar }}
                    style={styles.previewAvatarImage}
                    onError={() => setAvatarError(true)}
                  />
                ) : (
                  <View style={styles.previewAvatarFallback}>
                    <Image
                      source={require('../../assets/logo_39.png')}
                      style={styles.previewAvatarDefaultLogo}
                      resizeMode="contain"
                    />
                  </View>
                )}
                <View style={styles.previewBadge}>
                  <Camera size={12} color="#FFF" />
                </View>
              </View>
              <Text style={[styles.previewName, !isDark && styles.textDark]} numberOfLines={1}>
                {name || 'Nome do Sócio'}
              </Text>
              <Text style={styles.previewCategory}>
                {user?.memberCategory || 'Membro Oficial Grupo 39'}
              </Text>
            </View>

            {/* Campo de Edição do Nome */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, !isDark && styles.textDark]}>
                Nome Completo / Como queres ser tratado
              </Text>
              <View
                style={[
                  styles.inputContainer,
                  !isDark && styles.inputContainerLight,
                  error ? styles.inputError : null,
                ]}
              >
                <User size={16} color={isDark ? COLORS.textMuted : '#8FA89B'} />
                <TextInput
                  style={[styles.input, !isDark && styles.inputLight]}
                  value={name}
                  onChangeText={(val) => {
                    setName(val);
                    if (error) setError('');
                  }}
                  placeholder="Introduz o teu nome..."
                  placeholderTextColor={isDark ? '#6B8577' : '#94A3B8'}
                  maxLength={40}
                  autoCapitalize="words"
                />
              </View>
              {error ? (
                <View style={styles.errorRow}>
                  <AlertCircle size={13} color="#FF5252" />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}
            </View>

            {/* Foto de Perfil (Upload ou Logo da Claque) */}
            <View style={styles.fieldGroup}>
              <View style={styles.avatarHeaderRow}>
                <Text style={[styles.fieldLabel, !isDark && styles.textDark]}>
                  Foto de Perfil
                </Text>
                <TouchableOpacity
                  onPress={() => setCustomUrlMode(!customUrlMode)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.customUrlToggleText}>
                    {customUrlMode ? 'Carregar Ficheiro' : 'Colar Link URL'}
                  </Text>
                </TouchableOpacity>
              </View>

              {Platform.OS === 'web' && (
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleWebFileChange}
                />
              )}

              {customUrlMode ? (
                <View style={styles.customUrlBox}>
                  <View
                    style={[
                      styles.inputContainer,
                      !isDark && styles.inputContainerLight,
                    ]}
                  >
                    <ImageIcon size={16} color={isDark ? COLORS.textMuted : '#8FA89B'} />
                    <TextInput
                      style={[styles.input, !isDark && styles.inputLight]}
                      value={customUrlInput}
                      onChangeText={setCustomUrlInput}
                      placeholder="https://exemplo.com/avatar.jpg"
                      placeholderTextColor={isDark ? '#6B8577' : '#94A3B8'}
                      autoCapitalize="none"
                      keyboardType="url"
                    />
                  </View>
                  <TouchableOpacity
                    style={styles.applyUrlBtn}
                    onPress={handleApplyCustomUrl}
                    activeOpacity={0.8}
                  >
                    <Check size={14} color="#FFF" />
                    <Text style={styles.applyUrlBtnText}>Aplicar Imagem</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.uploadActionsCol}>
                  <TouchableOpacity
                    style={[styles.uploadPhotoBtn, !isDark && styles.uploadPhotoBtnLight]}
                    onPress={handlePickPhoto}
                    activeOpacity={0.82}
                    disabled={isUploading}
                  >
                    <Upload size={16} color="#FFFFFF" />
                    <Text style={styles.uploadPhotoBtnText}>
                      {isUploading ? 'A processar foto...' : 'Carregar a Minha Foto'}
                    </Text>
                  </TouchableOpacity>

                  {Boolean(avatar) && (
                    <TouchableOpacity
                      style={[styles.resetLogoBtn, !isDark && styles.resetLogoBtnLight]}
                      onPress={handleResetToClubLogo}
                      activeOpacity={0.8}
                    >
                      <RotateCcw size={14} color={isDark ? '#00E676' : '#00874E'} />
                      <Text style={[styles.resetLogoBtnText, !isDark && { color: '#00874E' }]}>
                        Repor Logo da Claque (Predefinição)
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>
          </ScrollView>

          {/* Rodapé com Ações */}
          <View style={[styles.modalFooter, !isDark && styles.modalFooterLight]}>
            <TouchableOpacity
              style={[styles.cancelBtn, !isDark && styles.cancelBtnLight]}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Text style={[styles.cancelBtnText, !isDark && styles.textDark]}>
                Cancelar
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleSave}
              activeOpacity={0.85}
            >
              <Sparkles size={16} color="#FFF" />
              <Text style={styles.saveBtnText}>Guardar Alterações</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modalCard: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '90%',
    backgroundColor: '#0D1612',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.25)',
    overflow: 'hidden',
    ...Platform.select({
      web: {
        boxShadow: '0 20px 45px rgba(0, 0, 0, 0.8), 0 0 25px rgba(0, 230, 118, 0.15)',
      },
    }),
  },
  modalCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 78, 0.25)',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  modalHeaderLight: {
    borderBottomColor: 'rgba(0, 135, 78, 0.12)',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0, 230, 118, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
  },
  modalSubtitle: {
    color: '#8FA89B',
    fontSize: 12,
    marginTop: 1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnLight: {
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  modalBody: {
    flexGrow: 0,
  },
  modalBodyContent: {
    padding: 20,
    gap: 18,
  },
  previewSection: {
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  previewSectionLight: {
    backgroundColor: '#F5F9F6',
    borderColor: 'rgba(0, 135, 78, 0.12)',
  },
  previewAvatarWrapper: {
    position: 'relative',
    marginBottom: 8,
  },
  previewAvatarImage: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2.5,
    borderColor: '#00E676',
  },
  previewAvatarFallback: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: '#00E676',
    padding: 6,
    overflow: 'hidden',
  },
  previewAvatarDefaultLogo: {
    width: '100%',
    height: '100%',
  },
  previewBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#00874E',
    borderWidth: 2,
    borderColor: '#0D1612',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewName: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
  },
  previewCategory: {
    color: '#00E676',
    fontSize: 11.5,
    fontWeight: '700',
    marginTop: 2,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    color: '#CFE0D8',
    fontSize: 12.5,
    fontWeight: '700',
  },
  avatarHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  customUrlToggleText: {
    color: '#00E676',
    fontSize: 11.5,
    fontWeight: '700',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#121F19',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 14,
    height: 44,
  },
  inputContainerLight: {
    backgroundColor: '#F8FAF9',
    borderColor: 'rgba(0, 135, 78, 0.2)',
  },
  inputError: {
    borderColor: '#FF5252',
  },
  input: {
    flex: 1,
    color: '#FFF',
    fontSize: 14,
    paddingVertical: 0,
  },
  inputLight: {
    color: '#0E1712',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  errorText: {
    color: '#FF5252',
    fontSize: 11.5,
    fontWeight: '600',
  },
  customUrlBox: {
    gap: 8,
  },
  applyUrlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#00874E',
    paddingVertical: 8,
    borderRadius: 10,
  },
  applyUrlBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  uploadActionsCol: {
    gap: 10,
  },
  uploadPhotoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#00874E',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.45)',
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 14,
  },
  uploadPhotoBtnLight: {
    backgroundColor: '#00874E',
    borderColor: 'rgba(0, 93, 53, 0.45)',
  },
  uploadPhotoBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  resetLogoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: 'rgba(0, 230, 118, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.3)',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  resetLogoBtnLight: {
    backgroundColor: '#EBF7F0',
    borderColor: 'rgba(0, 135, 78, 0.25)',
  },
  resetLogoBtnText: {
    color: '#00E676',
    fontSize: 12.5,
    fontWeight: '700',
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  presetItem: {
    width: '30%',
    alignItems: 'center',
    padding: 8,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1.5,
    borderColor: 'transparent',
    position: 'relative',
  },
  presetItemSelected: {
    borderColor: '#00E676',
    backgroundColor: 'rgba(0, 230, 118, 0.08)',
  },
  presetImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginBottom: 6,
  },
  selectedBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#00E676',
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetLabel: {
    color: '#A0B4AA',
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  presetLabelLight: {
    color: '#4B5563',
  },
  presetLabelSelected: {
    color: '#00E676',
    fontWeight: '800',
  },
  modalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  modalFooterLight: {
    borderTopColor: 'rgba(0, 135, 78, 0.12)',
  },
  cancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  cancelBtnLight: {},
  cancelBtnText: {
    color: '#A0B4AA',
    fontSize: 13,
    fontWeight: '700',
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#00874E',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#00E676',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 14px rgba(0, 135, 78, 0.4)',
      },
    }),
  },
  saveBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '800',
  },
  textDark: {
    color: '#0E1712',
  },
  textMutedDark: {
    color: '#556A5E',
  },
});
