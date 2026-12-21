<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // default-nya false, bikin semua request kena 403
    }

    public function rules(): array
    {
        // POST: field wajib. PATCH: hanya divalidasi kalau dikirim.
        $req = $this->isMethod('PATCH') ? 'sometimes' : 'required';
        

        return [
            'title' => [
                $req, 'string', 'max:255',
                Rule::unique('media', 'title')->ignore($this->route('media')),
            ],
            'type' => [$req, Rule::in(['movie', 'series'])],
            'genre' => [$req, 'string', 'max:100'],
            'release_year' => ['nullable', 'integer', 'min:1888', 'max:2100'],
            'description' => ['nullable', 'string'],
            'thumbnail' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul media wajib diisi',
            'title.unique' => 'Judul media sudah ada',
            'type.required' => 'Jenis media wajib diisi',
            'type.in' => 'Jenis media harus movie atau series',
            'genre.required' => 'Genre wajib diisi',

            'thumbnail.image' => 'Thumbnail harus berupa gambar',
            'thumbnail.mimes' => 'Thumbnail harus jpg, jpeg, png, atau webp',
            'thumbnail.max' => 'Ukuran thumbnail maksimal 2 MB',
        ];
    }
}