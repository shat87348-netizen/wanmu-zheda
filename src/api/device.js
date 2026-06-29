import request from '@/utils/request'

export function update(data) {
  return request({
    url: '/image/device/update',
    method: 'put',
    data
  })
}

export function create(data) {
  return request({
    url: '/image/device/create',
    method: 'post',
    data
  })
}

export function list() {
  return request({
    url: '/image/device/list',
    method: 'get',
  })
}

export function batchDelete(ids) {
  return request({
    url: `/image/device/delete-list?ids=${ids.join(',')}`,
    method: 'delete'
  })
}