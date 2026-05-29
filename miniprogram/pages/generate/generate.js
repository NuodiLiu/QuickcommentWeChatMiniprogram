const services = require('../../data/services.js');
const highlights = require('../../data/highlights.js');

const CONTENT_TYPES = ['评价', '笔记', '朋友圈'];
const LENGTHS = ['随机', '短', '中', '长'];
const DOCTORS = ['默认', '张医生', '李医生', '王医生', '陈护士', '林护士'];

Page({
  data: {
    contentTypes: CONTENT_TYPES,
    lengths: LENGTHS,
    services,
    highlights,
    contentType: '评价',
    length: '随机',
    doctor: '默认',
    selectedServices: [],
    selectedHighlights: [],
    selectedServicesMap: {},
    selectedHighlightsMap: {},
    loading: false,
    result: '',
    error: '',
    copied: false,
  },

  copyToClipboard(text) {
    wx.setClipboardData({
      data: text,
      success: () => {
        this.setData({ copied: true });
        clearTimeout(this._copyTimer);
        this._copyTimer = setTimeout(() => {
          this.setData({ copied: false });
        }, 2000);
      },
      fail: () => {
        wx.showModal({
          title: '复制失败',
          content: text,
          showCancel: false,
          confirmText: '我知道了',
        });
      },
    });
  },

  onDoctorTap() {
    wx.showActionSheet({
      itemList: DOCTORS,
      success: (res) => {
        this.setData({ doctor: DOCTORS[res.tapIndex] });
      },
    });
  },

  onContentTypeTap(e) {
    this.setData({ contentType: e.currentTarget.dataset.value });
  },

  onLengthTap(e) {
    this.setData({ length: e.currentTarget.dataset.value });
  },

  onToggleService(e) {
    const value = e.currentTarget.dataset.value;
    const map = { ...this.data.selectedServicesMap };
    if (map[value]) delete map[value];
    else map[value] = true;
    this.setData({
      selectedServicesMap: map,
      selectedServices: Object.keys(map),
    });
  },

  onToggleHighlight(e) {
    const value = e.currentTarget.dataset.value;
    const map = { ...this.data.selectedHighlightsMap };
    if (map[value]) delete map[value];
    else map[value] = true;
    this.setData({
      selectedHighlightsMap: map,
      selectedHighlights: Object.keys(map),
    });
  },

  onClearSelection() {
    this.setData({
      selectedServices: [],
      selectedHighlights: [],
      selectedServicesMap: {},
      selectedHighlightsMap: {},
    });
  },

  onGenerate() {
    if (this.data.loading) return;
    if (
      this.data.selectedServices.length === 0 &&
      this.data.selectedHighlights.length === 0
    ) {
      wx.showToast({ title: '请至少选一项服务或宣传点', icon: 'none' });
      return;
    }
    if (!wx.cloud) {
      this.setData({ error: '当前微信版本过低，无法使用云能力' });
      return;
    }

    this.setData({ loading: true, result: '', error: '' });

    wx.cloud.callFunction({
      name: 'generateReview',
      data: {
        contentType: this.data.contentType,
        services: this.data.selectedServices,
        highlights: this.data.selectedHighlights,
        length: this.data.length,
      },
    })
      .then((res) => {
        const result = (res && res.result) || {};
        if (result.ok) {
          this.setData({ result: result.content, loading: false });
          this.copyToClipboard(result.content);
        } else {
          this.setData({
            error: result.error || '生成失败，请重试',
            loading: false,
          });
        }
      })
      .catch((err) => {
        this.setData({
          error: (err && err.errMsg) || '网络错误，请重试',
          loading: false,
        });
      });
  },

  onCopy() {
    if (!this.data.result) return;
    this.copyToClipboard(this.data.result);
  },
});
